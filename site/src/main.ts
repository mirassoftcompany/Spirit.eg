import './style.css'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { applyLang, dict, type Lang } from './i18n'
import { mapSVG, PLACES } from './map'
import { protect } from './protect'

protect()
gsap.registerPlugin(ScrollTrigger)

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const fine = matchMedia('(pointer: fine)').matches
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[]
const img = (n: string) => `img/p/${n}.webp`
let lang: Lang = 'ja'
try { if (localStorage.getItem('lang') === 'en') lang = 'en' } catch { /* noop */ }
const t = (k: string) => dict[lang][k] ?? k

/* ================= build ================= */
$('[data-map]').innerHTML = mapSVG()

const CITY_L = ['cairo', 'luxor', 'white']
const CITY_R = ['aswan', 'abusimbel', 'hurghada']
const cityCard = (id: string) => {
  const p = PLACES.find((x) => x.id === id)!
  return `<button type="button" class="city" data-city="${id}">
    <span class="city-arch"><img src="${img(p.img!)}" alt="" loading="lazy" decoding="async"></span>
    <span class="city-txt"><b class="cj">${p.ja}</b><span class="ce">${p.en}</span><span class="cd" data-cd="${id}"></span></span>
  </button>`
}
$('[data-cities="l"]').innerHTML = CITY_L.map(cityCard).join('')
$('[data-cities="r"]').innerHTML = CITY_R.map(cityCard).join('')

const MARQ = ['ギザ', 'GIZA', 'ルクソール', 'LUXOR', 'アスワン', 'ASWAN', 'アブシンベル', 'ABU SIMBEL', '白砂漠', 'WHITE DESERT', '紅海', 'RED SEA', 'カイロ', 'CAIRO']
const marq = MARQ.map((w, i) => `<span class="${i % 2 ? 'mq-l' : 'mq-j'}">${w}</span><i>✦</i>`).join('')
$('[data-marquee]').innerHTML = marq + marq

// Hieroglyph texture (Egyptian Hieroglyphs block, subset font loaded on demand)
const GL = '𓀀𓀁𓀃𓁐𓁟𓂀𓂋𓂝𓃀𓃭𓃾𓄿𓅓𓅱𓆣𓆑𓇋𓇯𓈖𓉐𓊃𓊪𓋴𓌳𓍿𓎛𓏏𓏤𓐍𓋹𓆓𓂻'
const font = document.createElement('link')
font.rel = 'stylesheet'
font.href = `https://fonts.googleapis.com/css2?family=Noto+Sans+Egyptian+Hieroglyphs&display=swap&text=${encodeURIComponent(GL)}`
document.head.appendChild(font)
const glyphs = [...GL]
$('[data-glyphs]').textContent = Array.from({ length: 900 }, (_, i) => glyphs[(i * 7 + (i >> 3)) % glyphs.length]).join('')

const NILE = [
  { k: 'c', im: 'tower', ph: 'cairo' },
  { k: 'l', im: 'karnak', ph: 'tomb' },
  { k: 'a', im: 'felucca', ph: 'nilesails' },
  { k: 's', im: 'abusimbel', ph: 'relief' },
]
$('[data-nile-track]').innerHTML = NILE.map((n, i) => `
  <article class="stop">
    <figure class="stop-main"><img src="${img(n.im)}" alt="" loading="lazy" decoding="async"></figure>
    <div class="stop-side">
      <span class="stop-no">0${i + 1}</span>
      <p class="stop-day" data-i18n="nile.${n.k}.d"></p>
      <h3 data-i18n="nile.${n.k}.t"></h3>
      <p data-i18n="nile.${n.k}.b"></p>
      <figure class="stop-sub"><img src="${img(n.ph)}" alt="" loading="lazy" decoding="async"></figure>
    </div>
  </article>`).join('')

const DEST = ['white', 'reef', 'tomb', 'mosque', 'sunsail']
$('[data-dest-bgs]').innerHTML = DEST.map((d, i) => `<img src="${img(d)}" alt="" loading="lazy" decoding="async" data-bg="${i}">`).join('')

const TOURS = [
  { k: 'classic', im: 'abusimbel2' }, { k: 'three', im: 'camelblue' }, { k: 'day', im: 'sphinx' },
  { k: 'nile', im: 'nilesails' }, { k: 'private', im: 'relief' }, { k: 'free', im: 'aerial' },
]
$('[data-tours]').innerHTML = TOURS.map((x, i) => `
  <a class="tour" href="#contact">
    <img src="${img(x.im)}" alt="" loading="lazy" decoding="async">
    <span class="tour-no">0${i + 1}</span>
    <div class="tour-info">
      <p class="tour-d" data-i18n="tour.${x.k}.d"></p>
      <h3 data-i18n="tour.${x.k}"></h3>
      <p class="tour-t" data-i18n="tour.${x.k}.t"></p>
      <p class="tour-foot"><span data-i18n="tour.price"></span><span class="go"><span data-i18n="tour.more"></span><i class="arrow"></i></span></p>
    </div>
  </a>`).join('')

/* ================= destination slider ================= */
let active = 0
let busy = false
let timer: gsap.core.Tween | null = null
const bgs = $$<HTMLImageElement>('[data-bg]')
function renderDestCopy(i: number, animate = true) {
  const n = i + 1
  const box = $('[data-dest-copy]')
  box.innerHTML = `<p class="dest-k">${t(`dest.${n}k`)}</p>
    <h2 class="dest-t">${t(`dest.${n}t`)}</h2>
    <p class="dest-b">${t(`dest.${n}b`)}</p>
    <a class="btn btn-glass" href="#contact"><span>${t('dest.discover')}</span><i class="arrow"></i></a>`
  $('[data-num]').textContent = String(n).padStart(2, '0')
  const order = [1, 2, 3].map((o) => (i + o) % DEST.length)
  $('[data-dest-cards]').innerHTML = order.map((j) => `
    <button type="button" class="dcard" data-go="${j}">
      <img src="${img(DEST[j])}" alt="" loading="lazy" decoding="async">
      <span><small>${t(`dest.${j + 1}k`)}</small><b>${t(`dest.${j + 1}t`)}</b></span>
    </button>`).join('')
  $$<HTMLButtonElement>('[data-go]').forEach((b) => b.addEventListener('click', () => goDest(+b.dataset.go!, b)))
  if (animate && !reduce) {
    gsap.from(box.children, { y: 40, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'expo.out' })
    gsap.from('.dcard', { x: 60, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out' })
  }
}
function goDest(i: number, fromCard?: HTMLElement) {
  if (busy || i === active) return
  busy = true
  const sec = $('[data-dest]').getBoundingClientRect()
  const next = bgs[i]
  bgs.forEach((b) => b.classList.remove('top'))
  next.classList.add('top'); next.style.opacity = '1'
  let from = 'inset(0px 0px 0px 100% round 0px)'
  if (fromCard) {
    const r = fromCard.getBoundingClientRect()
    from = `inset(${r.top - sec.top}px ${sec.right - r.right}px ${sec.bottom - r.bottom}px ${r.left - sec.left}px round 18px)`
  }
  const done = () => {
    bgs.forEach((b, k) => { b.style.opacity = k === i ? '1' : '0'; b.style.clipPath = ''; b.classList.remove('top') })
    active = i; busy = false; startTimer()
  }
  renderDestCopy(i, !reduce)
  if (reduce) { done(); return }
  gsap.fromTo(next, { clipPath: from, scale: 1.15 }, {
    clipPath: 'inset(0px 0px 0px 0px round 0px)', scale: 1, duration: 1.15, ease: 'expo.inOut', onComplete: done,
  })
}
function startTimer() {
  timer?.kill()
  if (reduce) return
  timer = gsap.fromTo('[data-prog]', { scaleX: 0 }, { scaleX: 1, duration: 6, ease: 'none', onComplete: () => goDest((active + 1) % DEST.length) })
}
bgs[0].style.opacity = '1'
$('[data-next]').addEventListener('click', () => goDest((active + 1) % DEST.length))
$('[data-prev]').addEventListener('click', () => goDest((active - 1 + DEST.length) % DEST.length))

/* ================= language ================= */
function renderLangBits(animate = false) {
  $$('[data-cd]').forEach((el) => {
    const p = PLACES.find((x) => x.id === el.dataset.cd)!
    el.textContent = lang === 'ja' ? p.dja : p.den
  })
  $('[data-tour-select]').innerHTML = [`<option>${t('form.opt0')}</option>`, ...TOURS.map((x) => `<option>${t('tour.' + x.k)}</option>`)].join('')
  renderDestCopy(active, animate)
}
$$<HTMLButtonElement>('[data-lang]').forEach((b) => b.addEventListener('click', () => {
  lang = b.dataset.lang as Lang
  applyLang(lang)
  renderLangBits()
  ScrollTrigger.refresh()
}))

/* ================= map ================= */
function focusPlace(id: string) {
  $$('.pin').forEach((g) => g.classList.toggle('on', g.dataset.place === id))
  $$('.city').forEach((c) => c.classList.toggle('on', c.dataset.city === id))
}
$$('.pin').forEach((g) => {
  const go = () => focusPlace(g.dataset.place!)
  g.addEventListener('mouseenter', go); g.addEventListener('focus', go); g.addEventListener('click', go)
})
$$('.city').forEach((c) => {
  const go = () => focusPlace(c.dataset.city!)
  c.addEventListener('mouseenter', go); c.addEventListener('focus', go); c.addEventListener('click', go)
})
focusPlace('cairo')

/* ================= form ================= */
$<HTMLFormElement>('[data-form]').addEventListener('submit', (e) => {
  e.preventDefault()
  $('[data-form-ok]').hidden = false
})

/* ================= nav ================= */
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

/* ================= first paint ================= */
applyLang(lang)
renderLangBits()

/* ================= smooth scroll ================= */
let lenis: Lenis | null = null
if (!reduce) {
  lenis = new Lenis({ lerp: 0.1 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((tm) => lenis!.raf(tm * 1000))
  gsap.ticker.lagSmoothing(0)
}
$$<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const el = document.querySelector(a.getAttribute('href')!)
    if (!el) return
    e.preventDefault()
    if (lenis) lenis.scrollTo(el as HTMLElement, { duration: 1.4 })
    else el.scrollIntoView()
  }),
)
ScrollTrigger.create({ start: 60, end: 'max', onToggle: (s) => nav.classList.toggle('scrolled', s.isActive) })

/* ================= motion ================= */
const loader = $('[data-loader]')
if (reduce) {
  loader.remove()
  document.documentElement.classList.add('reduced')
} else {
  const ease = 'expo.out'
  // Loader → hero: EGYPT rises out of the desert behind the pyramid
  gsap.timeline({ defaults: { ease } })
    .from('.loader-line', { scaleX: 0, duration: 0.7, ease: 'power3.inOut' })
    .from('.loader-mark b', { y: 20, opacity: 0, duration: 0.6 }, '-=0.3')
    .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, '+=0.15')
    .set(loader, { display: 'none' })
    .from('.h-bg, .h-fg', { scale: 1.22, duration: 2.2, ease: 'power3.out' }, '<')
    .from('.h-word span', { yPercent: 115, duration: 1.7, stagger: 0.09, ease: 'expo.out' }, '<0.3')
    .from('.hero-copy > *', { y: 30, opacity: 0, duration: 1, stagger: 0.08 }, '<0.5')
    .from('.hero-stats > div', { y: 24, opacity: 0, duration: 0.9, stagger: 0.07 }, '<0.1')
    .from('.nav', { y: -30, opacity: 0, duration: 0.9 }, '<')
    .from('.hero-tate', { opacity: 0, x: 20, duration: 1 }, '<')
    .add(startTimer)

  // Pointer depth on the hero (three planes)
  if (fine) {
    const planes: [string, number][] = [['.h-bg', 8], ['.h-word', 20], ['.h-fg', 32]]
    const qs = planes.map(([s, d]) => [gsap.quickTo(s, 'x', { duration: 1.2, ease: 'power3' }), gsap.quickTo(s, 'y', { duration: 1.2, ease: 'power3' }), d] as const)
    $('.hero').addEventListener('pointermove', (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5
      qs.forEach(([qx, qy, d]) => { qx(-nx * d); qy(-ny * d * 0.6) })
    })
  }
  // Scroll depth: the word sinks behind the desert
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.h-word', { yPercent: 40, ease: 'none' }, 0)
    .to('.h-bg', { yPercent: 6, ease: 'none' }, 0)
    .to('.hero-ui', { yPercent: -30, opacity: 0, ease: 'none' }, 0)

  // Intro: lines light up as you read (gradient keeps Japanese line-breaking intact)
  gsap.fromTo('.intro-text', { '--p': -20 }, {
    '--p': 120, ease: 'none',
    scrollTrigger: { trigger: '.intro-text', start: 'top 82%', end: 'bottom 40%', scrub: true },
  })

  // Map draws itself
  $$<SVGPathElement>('.egypt .draw').forEach((p) => { p.style.strokeDasharray = `${p.getTotalLength()}` })
  gsap.timeline({ scrollTrigger: { trigger: '.places', start: 'top 60%', once: true }, defaults: { ease } })
    .fromTo('.egypt .draw', { strokeDashoffset: (_i, el: SVGPathElement) => el.getTotalLength() }, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut', stagger: 0.2 })
    .from('.egypt .land, .egypt .land-hatch, .egypt .nile-glow, .egypt .lake', { opacity: 0, duration: 1.2 }, 0.6)
    .from('.pin', { scale: 0, opacity: 0, transformOrigin: '0 0', duration: 0.8, stagger: 0.07, ease: 'back.out(2)' }, 1.2)
    .from('.city', { y: 50, opacity: 0, duration: 1, stagger: 0.08 }, 0.4)

  const mm = gsap.matchMedia()
  // Giza: an arched window opens onto the plateau
  mm.add('(min-width: 821px)', () => {
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.giza', start: 'top top', end: '+=240%', scrub: 0.8, pin: '.giza-pin', anticipatePin: 1 },
    })
      .fromTo('[data-giza-media]', { clipPath: 'inset(16% 32% 12% 32% round 300px 300px 20px 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', duration: 0.45 }, 0)
      .fromTo('.g1', { scale: 1.4 }, { scale: 1, duration: 0.6 }, 0)
      .fromTo('.giza-word', { scale: 0.8, opacity: 1 }, { scale: 1.7, opacity: 0, duration: 0.4 }, 0)
      .fromTo('.giza-shade', { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.35)
      .from('.giza-text > *', { y: 60, opacity: 0, stagger: 0.04, duration: 0.15 }, 0.42)
      .to('.g2', { opacity: 1, duration: 0.15 }, 0.68)
      .fromTo('.g2', { scale: 1.15 }, { scale: 1, duration: 0.32 }, 0.68)
      .from('.giza-facts > div', { y: 60, opacity: 0, stagger: 0.05, duration: 0.15 }, 0.72)
  })
  mm.add('(max-width: 820px)', () => {
    gsap.set('.giza-word', { opacity: 0 })
    gsap.set('.giza-shade', { opacity: 1 })
    gsap.from('.giza-text > *, .giza-facts > div', { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease, scrollTrigger: { trigger: '.giza', start: 'top 60%', once: true } })
  })

  // Nile: travel south, horizontally
  mm.add('(min-width: 821px)', () => {
    const track = $('[data-nile-track]')
    const dist = () => Math.max(0, track.scrollWidth - innerWidth)
    const st = { trigger: '#nile', start: 'top top', end: () => '+=' + dist(), scrub: 0.8 }
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { ...st, pin: '.nile-pin', invalidateOnRefresh: true, anticipatePin: 1 } })
      .to(track, { x: () => -dist() }, 0)
      .fromTo('[data-river]', { scaleX: 0 }, { scaleX: 1 }, 0)
      .fromTo('[data-boat]', { left: '0%' }, { left: '100%' }, 0)
  })

  gsap.from('.dest-ui, .dest-bar', { y: 50, opacity: 0, duration: 1.2, ease, scrollTrigger: { trigger: '.dest', start: 'top 70%', once: true } })

  $$('.sec-head').forEach((el) => gsap.from(el.children, { y: 40, opacity: 0, duration: 1.1, stagger: 0.08, ease, scrollTrigger: { trigger: el, start: 'top 85%', once: true } }))
  ScrollTrigger.batch('.tour, .why-card, .flow-steps li', {
    start: 'top 88%', once: true,
    onEnter: (els) => { gsap.from(els, { y: 70, opacity: 0, duration: 1.1, stagger: 0.09, ease }) },
  })
  gsap.fromTo('.why-bg', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.why', start: 'top bottom', end: 'bottom top', scrub: true } })
  gsap.fromTo('.contact-bg', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: true } })
  gsap.from('.contact-copy > *, .form', { y: 50, opacity: 0, duration: 1.1, stagger: 0.08, ease, scrollTrigger: { trigger: '.contact', start: 'top 60%', once: true } })

  // Magnetic buttons
  if (fine) $$('.btn').forEach((b) => {
    const qx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), qy = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' })
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.18); qy((e.clientY - r.top - r.height / 2) * 0.25) })
    b.addEventListener('pointerleave', () => { qx(0); qy(0) })
  })
}

addEventListener('load', () => ScrollTrigger.refresh())
