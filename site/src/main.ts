import './style.css'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { applyLang, type Lang } from './i18n'
import { mapSVG, PLACES } from './map'
import { gizaScene, nileScene } from './scenes'
import { protect } from './protect'

protect()

gsap.registerPlugin(ScrollTrigger)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[]

/* ---------- build ---------- */
$('[data-map]').innerHTML = mapSVG()
$('[data-giza]').innerHTML = gizaScene()
$('[data-nile]').innerHTML = nileScene()

const TOURS = [
  { k: 'classic', img: 'tour-classic.png', tone: 'sand' },
  { k: 'three', img: 'tour-three.png', tone: 'stone' },
  { k: 'day', img: 'tour-day.png', tone: 'sun' },
  { k: 'nile', img: 'tour-nile.png', tone: 'river' },
  { k: 'private', img: 'tour-private.png', tone: 'tomb' },
  { k: 'free', img: 'tour-free.png', tone: 'dusk' },
]
$('[data-tours]').innerHTML = TOURS.map((t, i) => `
  <a class="tour" href="#cta">
    <figure class="ph" data-tone="${t.tone}"><img src="img/${t.img}" alt="" loading="lazy" decoding="async"></figure>
    <div class="tour-body">
      <p class="tour-meta"><span class="idx">0${i + 1}</span><span data-i18n="tour.${t.k}.d"></span></p>
      <h3 data-i18n="tour.${t.k}"></h3>
      <p data-i18n="tour.${t.k}.t"></p>
      <p class="tour-price"><span data-i18n="tour.from"></span><b data-i18n="tour.ask"></b></p>
      <span class="link"><span data-i18n="tour.more"></span><i class="arrow" aria-hidden="true"></i></span>
    </div>
  </a>`).join('')

/* Image slots: keep the drawn stand-in until the PNG arrives. */
$$<HTMLImageElement>('img').forEach((img) => {
  const ok = () => img.closest('.layer, .ph')?.classList.add('has-img')
  const fail = () => img.remove()
  if (img.complete) (img.naturalWidth ? ok() : fail())
  img.addEventListener('load', ok)
  img.addEventListener('error', fail)
})

/* ---------- language ---------- */
let lang: Lang = 'ja'
try { if (localStorage.getItem('lang') === 'en') lang = 'en' } catch { /* noop */ }
applyLang(lang)
$$<HTMLButtonElement>('[data-lang]').forEach((b) =>
  b.addEventListener('click', () => {
    lang = b.dataset.lang as Lang
    applyLang(lang)
    showPlace(current)
    ScrollTrigger.refresh()
  }),
)

/* ---------- map interaction ---------- */
const card = $('[data-card]')
let current = 'cairo'
function showPlace(id: string) {
  const p = PLACES.find((x) => x.id === id)!
  current = id
  $$('.pin').forEach((g) => g.classList.toggle('on', g.dataset.place === id))
  $('.pc-name', card).textContent = lang === 'ja' ? `${p.ja}  ${p.en}` : p.en
  $('.pc-desc', card).textContent = lang === 'ja' ? p.dja : p.den
}
$$('.pin').forEach((g) => {
  const go = () => showPlace(g.dataset.place!)
  g.addEventListener('mouseenter', go)
  g.addEventListener('focus', go)
  g.addEventListener('click', go)
  g.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') go() })
})
showPlace('cairo')

/* ---------- nav ---------- */
const nav = $('[data-nav]')
const menuBtn = $<HTMLButtonElement>('.menu-btn')
const menu = $('#mobile-menu')
menuBtn.addEventListener('click', () => {
  const open = menuBtn.getAttribute('aria-expanded') !== 'true'
  menuBtn.setAttribute('aria-expanded', String(open))
  menu.hidden = !open
  document.body.classList.toggle('menu-open', open)
})
$$('a', menu).forEach((a) => a.addEventListener('click', () => menuBtn.click()))

/* ---------- smooth scroll ---------- */
let lenis: Lenis | null = null
if (!reduce) {
  lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis!.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}
$$<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const el = document.querySelector(a.getAttribute('href')!)
    if (!el) return
    e.preventDefault()
    if (lenis) lenis.scrollTo(el as HTMLElement, { offset: 0, duration: 1.2 })
    else el.scrollIntoView()
  }),
)
ScrollTrigger.create({ start: 80, end: 'max', onToggle: (s) => nav.classList.toggle('scrolled', s.isActive) })

/* ---------- motion ---------- */
if (reduce) {
  document.documentElement.classList.add('reduced')
} else {
  // Hero enters once
  $$<SVGPathElement>('.egypt .draw').forEach((p) => {
    const l = p.getTotalLength()
    p.style.strokeDasharray = `${l}`
  })
  const ease = 'expo.out'
  const tl = gsap.timeline({ defaults: { ease } })
  tl.from('[data-enter]', { y: 28, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.1)
    .fromTo('.egypt .draw', { strokeDashoffset: (_i, el: SVGPathElement) => el.getTotalLength() },
      { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', stagger: 0.25 }, 0.2)
    .from('.egypt .land, .egypt .land-hatch, .egypt .draw-fill', { opacity: 0, duration: 1.2 }, 0.9)
    .from('.egypt .sea', { opacity: 0, duration: 1 }, 1.2)
    .from('.pin', { scale: 0, opacity: 0, transformOrigin: '0 0', duration: 0.7, stagger: 0.06, ease: 'back.out(2.2)' }, 1.5)
    .from('.place-card, .map-hint, .tategaki, .scroll-cue', { opacity: 0, y: 12, duration: 0.8, stagger: 0.08 }, 2)

  // Hero exit: map leans toward Cairo as you scroll on
  gsap.to('.hero-map', {
    scale: 1.25, y: -40, opacity: 0.0, transformOrigin: '70% 15%', ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  })
  gsap.to('.hero-copy', {
    y: -80, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true },
  })

  const chapter = (sel: string, build: (tl: gsap.core.Timeline) => void) => {
    const root = $(sel)
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root, start: 'top top', end: '+=220%', scrub: 0.6, pin: $('.pin', root),
        anticipatePin: 1,
      },
    })
    tl.to($('.progress i', root), { scaleX: 1, duration: 1 }, 0)
    build(tl)
  }

  chapter('.chapter-giza', (tl) => {
    tl.fromTo('.chapter-giza .sky-night', { opacity: 0.85 }, { opacity: 0, duration: 0.6 }, 0)
      .fromTo('.chapter-giza .l-sky', { yPercent: 6 }, { yPercent: -2, duration: 1 }, 0)
      .fromTo('.chapter-giza .l-pyr', { yPercent: 4, scale: 1.04 }, { yPercent: 0, scale: 1, duration: 1 }, 0)
      .fromTo('.chapter-giza .l-camels', { xPercent: -40 }, { xPercent: 30, duration: 1 }, 0)
      .fromTo('.chapter-giza .l-sphinx', { yPercent: 10, xPercent: -6 }, { yPercent: 0, xPercent: 0, duration: 1 }, 0)
      .fromTo('.chapter-giza .k1', { xPercent: -10 }, { xPercent: 25, duration: 1 }, 0)
      .fromTo('.chapter-giza .k2', { xPercent: 15 }, { xPercent: -20, duration: 1 }, 0)
      .fromTo('.chapter-giza .p1', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.15 }, 0.02)
      .to('.chapter-giza .p1', { opacity: 0, y: -40, duration: 0.12 }, 0.45)
      .fromTo('.chapter-giza .p2', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.15 }, 0.55)
  })

  chapter('.chapter-nile', (tl) => {
    tl.fromTo('.chapter-nile .l-city', { scale: 1.08, yPercent: 3 }, { scale: 1, yPercent: 0, duration: 1 }, 0)
      .fromTo('.chapter-nile .l-boat', { xPercent: -55 }, { xPercent: 45, duration: 1 }, 0)
      .fromTo('.chapter-nile .windows rect', { opacity: 0 }, { opacity: 1, stagger: 0.008, duration: 0.1 }, 0.1)
      .fromTo('.chapter-nile .p1', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.15 }, 0.02)
      .to('.chapter-nile .p1', { opacity: 0, y: -40, duration: 0.12 }, 0.45)
      .fromTo('.chapter-nile .p2', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.15 }, 0.55)
  })

  // One quiet entrance per later section heading (not per card)
  $$('.sec-head, .why-grid > div:first-child, .cta-inner').forEach((el) =>
    gsap.from(el, { y: 30, opacity: 0, duration: 1, ease, scrollTrigger: { trigger: el, start: 'top 85%', once: true } }),
  )
  // Flow line draws across the four steps
  gsap.fromTo('.flow-steps', { '--line': 0 }, {
    '--line': 1, ease: 'none',
    scrollTrigger: { trigger: '.flow-steps', start: 'top 85%', end: 'top 45%', scrub: true },
  })
}

addEventListener('load', () => ScrollTrigger.refresh())
