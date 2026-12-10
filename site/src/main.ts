import { caravan } from './caravan'
import './style.css'
import './sub.css'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { applyLang, dict, type Lang } from './i18n'
import { PLACES } from './map'
import { protect } from './protect'
import { REVIEWS, POSTS, CATS, TOURS as TOUR_DATA } from './data'
import { footer, setLang } from './shell'
import type { Step } from './gl/map3d'

protect()
gsap.registerPlugin(ScrollTrigger)

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const fine = matchMedia('(pointer: fine)').matches
const mobile = matchMedia('(max-width: 820px)').matches || !fine
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[]
const img = (n: string) => `img/p/${n}.webp`
let lang: Lang = 'ja'
try { if (localStorage.getItem('lang') === 'en') lang = 'en' } catch { /* noop */ }
const t = (k: string) => dict[lang][k] ?? k
const glOK = (() => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } })()
if (!glOK) document.documentElement.classList.add('no-gl')

/* Frames never show empty: a framed photo stays hidden until its image has loaded, then both fade in together. */
const FRAMED = 'figure > img, .tour > img, .dcard img'
function hold(im: HTMLImageElement) {
  const f = im.parentElement
  if (!f || (im.complete && im.naturalWidth)) return
  f.classList.add('wait')
  const done = () => { f.classList.remove('wait'); f.classList.add('shown') }
  im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true })
}
new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
  if (n instanceof HTMLImageElement && n.matches(FRAMED)) hold(n)
  else if (n instanceof HTMLElement) n.querySelectorAll<HTMLImageElement>(FRAMED).forEach(hold)
}))).observe(document.body, { childList: true, subtree: true })
document.querySelectorAll<HTMLImageElement>(FRAMED).forEach(hold)

/* Hero scene: cover-fit a 3:2 stage in the hero (on phones, anchored on the great pyramid). Done in script so it
   lays out the same in every browser and embedded viewer. */
{
  const hero = $('.hero'), stage = $('[data-stage]')
  const layoutStage = () => {
    const W = hero.clientWidth, H = hero.clientHeight
    if (!W || !H) return
    const sw = Math.max(W, H * 1.5), sh = sw / 1.5
    const fx = W <= 820 ? 0.64 : 0.5
    const left = Math.min(0, Math.max(W - sw, W / 2 - fx * sw))
    Object.assign(stage.style, { width: sw + 'px', height: sh + 'px', left: left + 'px', top: (H - sh) / 2 + 'px' })
    stage.style.setProperty('--sw', sw + 'px'); stage.style.setProperty('--wl', -left + 'px'); stage.style.setProperty('--ww', W + 'px')
  }
  new ResizeObserver(layoutStage).observe(hero)
  layoutStage()
}

/* pointer light */
if (matchMedia('(pointer: fine)').matches) {
  const spot = $('.spot')
  addEventListener('pointermove', (e) => { spot.style.setProperty('--mx', e.clientX + 'px'); spot.style.setProperty('--my', e.clientY + 'px'); spot.classList.add('on') }, { passive: true })
  document.documentElement.addEventListener('pointerleave', () => spot.classList.remove('on'))
}

/* ================= build ================= */
const MARQ = ['ギザ', 'GIZA', 'ルクソール', 'LUXOR', 'アスワン', 'ASWAN', 'アブシンベル', 'ABU SIMBEL', '白砂漠', 'WHITE DESERT', '紅海', 'RED SEA', 'カイロ', 'CAIRO']
const marq = MARQ.map((w, i) => `<span class="${i % 2 ? 'mq-l' : 'mq-j'}">${w}</span><i>✦</i>`).join('')
$('[data-marquee]').innerHTML = marq + marq

const NILE = [
  { k: 'c', im: 'tower', ph: 'cairo' },
  { k: 'l', im: 'karnak', ph: 'balloon2' },
  { k: 'a', im: 'aswan', ph: 'redsail' },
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
      <figure class="stop-sub"><img src="${img(n.ph + '-s')}" alt="" loading="lazy" decoding="async"></figure>
    </div>
  </article>`).join('')

const DEST = ['white', 'balloons', 'tomb', 'gem', 'redsail']
$('[data-dest-bgs]').innerHTML = DEST.map((d, i) => `<img src="${img(d)}" alt="" loading="lazy" decoding="async" data-bg="${i}">`).join('')

const TOURS = [
  { k: 'classic', im: 'orangepyr' }, { k: 'three', im: 'caravan' }, { k: 'day', im: 'gem2' },
  { k: 'nile', im: 'cruise' }, { k: 'private', im: 'hatshepsut' }, { k: 'free', im: 'milkyway' },
]
$('[data-tours]').innerHTML = TOURS.map((x, i) => `
  <a class="tour" href="tour.html?id=${x.k}">
    <img src="${img(x.im)}" alt="" loading="lazy" decoding="async">
    <span class="tour-no">0${i + 1}</span>
    <div class="tour-info">
      <p class="tour-d" data-i18n="tour.${x.k}.d"></p>
      <h3 data-i18n="tour.${x.k}"></h3>
      <p class="tour-t" data-i18n="tour.${x.k}.t"></p>
      <p class="tour-foot"><span data-i18n="tour.price"></span><span class="go"><span data-i18n="tour.more"></span><i class="arrow"></i></span></p>
    </div>
  </a>`).join('')

/* ================= 3D map: steps, card, rail ================= */
// Photoreal miniature renders (transparent WebP in public/img/m/). A place listed here shows its render;
// any other place falls back to the procedural 3D model.
const MINIS: Record<string, { src: string; aspect: number; base: number }> = {
  cairo: { src: 'img/m/giza.webp', aspect: 0.656, base: 0.364 },
  alex: { src: 'img/m/alex.webp', aspect: 0.75, base: 0.343 },
  siwa: { src: 'img/m/siwa.webp', aspect: 0.845, base: 0.327 },
  white: { src: 'img/m/white.webp', aspect: 0.77, base: 0.339 },
  luxor: { src: 'img/m/luxor.webp', aspect: 0.973, base: 0.311 },
  aswan: { src: 'img/m/aswan.webp', aspect: 0.676, base: 0.359 },
  abusimbel: { src: 'img/m/abusimbel.webp', aspect: 0.797, base: 0.335 },
  hurghada: { src: 'img/m/hurghada.webp', aspect: 0.926, base: 0.316 },
  sinai: { src: 'img/m/sinai.webp', aspect: 0.819, base: 0.332 },
}

const STEPS: Step[] = [
  { id: null, d: 96, phi: 42, theta: 0 },
  { id: 'cairo', d: 19, phi: 60, theta: -16 },
  { id: 'alex', d: 19, phi: 60, theta: 12 },
  { id: 'siwa', d: 19, phi: 58, theta: -14 },
  { id: 'white', d: 19, phi: 58, theta: 14 },
  { id: 'luxor', d: 23, phi: 64, theta: -10 },
  { id: 'aswan', d: 19, phi: 60, theta: 16 },
  { id: 'abusimbel', d: 19, phi: 62, theta: -8 },
  { id: 'hurghada', d: 18, phi: 58, theta: 18 },
  { id: 'sinai', d: 20, phi: 60, theta: -12 },
]
let mapStep = -1
function renderCard(i: number) {
  const s = STEPS[i], card = $('[data-m3-card]')
  const n = `<span class="m3-n">${String(i + 1).padStart(2, '0')}<i>/ ${String(STEPS.length).padStart(2, '0')}</i></span>`
  if (!s.id) {
    card.innerHTML = `<figure class="m3-fig"><img src="${img('hero-s')}" alt=""></figure>
      <div class="m3-body">${n}<p class="m3-k">${t('map.ovk')}</p><h3>${t('map.ovt')}</h3><p>${t('map.ovb')}</p></div>`
  } else {
    const p = PLACES.find((x) => x.id === s.id)!
    card.innerHTML = `<figure class="m3-fig"><img src="${img(p.img! + '-s')}" alt=""></figure>
      <div class="m3-body">${n}<p class="m3-k">${lang === 'ja' ? p.en : p.ja}</p><h3>${lang === 'ja' ? p.ja : p.en}</h3><p>${lang === 'ja' ? p.dja : p.den}</p>
      <a class="btn btn-glass btn-sm" href="place.html?id=${p.id}"><span>${t('map.more')}</span><i class="arrow"></i></a></div>`
  }
  $$('li', $('[data-m3-rail]')).forEach((li, k) => li.classList.toggle('on', k === i))
  if (!reduce) {
    gsap.fromTo(card.querySelector('.m3-fig img'), { scale: 1.25, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1, ease: 'expo.out' })
    gsap.fromTo(card.querySelectorAll('.m3-body > *'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.05, ease: 'expo.out' })
  }
}
function renderRail() {
  $('[data-m3-rail]').innerHTML = STEPS.map((s, i) => {
    const name = s.id ? (lang === 'ja' ? PLACES.find((p) => p.id === s.id)!.ja : PLACES.find((p) => p.id === s.id)!.en) : t('map.ovk')
    return `<li class="${i === mapStep ? 'on' : ''}"><button type="button" data-step="${i}"><i></i><span>${name}</span></button></li>`
  }).join('')
  $$<HTMLButtonElement>('[data-step]').forEach((b) => b.addEventListener('click', () => scrollToStep(+b.dataset.step!)))
}
let mapST: ScrollTrigger | null = null
function scrollToStep(i: number) {
  if (!mapST) return
  const y = mapST.start + (mapST.end - mapST.start) * (i / (STEPS.length - 1))
  if (lenis) lenis.scrollTo(y, { duration: 1.6 }); else scrollTo(0, y)
}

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
      <img src="${img(DEST[j] + '-s')}" alt="" decoding="async">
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
function renderHomeExtras() {
  const L = (x: { ja: string; en: string }) => x[lang]
  $('[data-reviews]').innerHTML = REVIEWS.map((r) => `<figure class="review glass"><blockquote>${L(r.text)}</blockquote><figcaption><b>${L(r.who)}</b><a href="tour.html?id=${r.tour}">${L(TOUR_DATA.find((x) => x.id === r.tour)!.name)}</a></figcaption></figure>`).join('')
  const fmt = (d: string) => { const [y, mo, dd] = d.split('-'); return lang === 'ja' ? `${y}年${+mo}月${+dd}日` : new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) }
  $('[data-news]').innerHTML = POSTS.slice(0, 3).map((p) => `<a class="post" href="post.html?id=${p.id}"><figure class="ph"><img src="img/p/${p.img}.webp" alt="" loading="lazy" decoding="async"></figure><div class="post-b"><p class="post-k"><span>${L(CATS[p.cat])}</span><time>${fmt(p.date)}</time></p><h3>${L(p.title)}</h3><p>${L(p.lead)}</p></div></a>`).join('')
  setLang(lang)
  const f = document.querySelector('footer.foot'); if (f) f.outerHTML = footer()
}
function renderLangBits(animate = false) {
  renderHomeExtras()
  $('[data-tour-select]').innerHTML = [`<option>${t('form.opt0')}</option>`, ...TOURS.map((x) => `<option>${t('tour.' + x.k)}</option>`)].join('')
  renderDestCopy(active, animate)
  renderRail()
  renderCard(Math.max(0, mapStep))
}
$$<HTMLButtonElement>('[data-lang]').forEach((b) => b.addEventListener('click', () => {
  lang = b.dataset.lang as Lang
  applyLang(lang)
  renderLangBits()
  ScrollTrigger.refresh()
}))

/* ================= form + nav ================= */
$<HTMLFormElement>('[data-form]').addEventListener('submit', (e) => { e.preventDefault(); $('[data-form-ok]').hidden = false })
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

applyLang(lang)
renderLangBits()

/* ================= smooth scroll ================= */
let lenis: Lenis | null = null
if (!reduce) {
  lenis = new Lenis({ lerp: 0.14 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((tm) => lenis!.raf(tm * 1000))
  gsap.ticker.lagSmoothing(0)
}
$$<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const el = document.querySelector(a.getAttribute('href')!)
    if (!el) return
    e.preventDefault()
    if (lenis) lenis.scrollTo(el as HTMLElement, { duration: 1.6 })
    else el.scrollIntoView()
  }),
)
ScrollTrigger.create({ start: 60, end: 'max', onToggle: (s) => nav.classList.toggle('scrolled', s.isActive) })

/* ================= hero dust (2D canvas, cheap) ================= */
function dust() {
  const c = $<HTMLCanvasElement>('[data-dust]'), g = c.getContext('2d')!
  let w = 0, h = 0, on = true
  const N = mobile ? 34 : 70
  const ps = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), r: 0.4 + Math.random() * 1.6, s: 0.15 + Math.random() * 0.5, o: Math.random() * 6.28 }))
  const size = () => { const d = Math.min(devicePixelRatio, 2); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0) }
  size(); addEventListener('resize', size)
  const spark = document.createElement('canvas'); spark.width = spark.height = 32
  { const s = spark.getContext('2d')!, gr = s.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,236,200,1)'); gr.addColorStop(0.25, 'rgba(255,200,130,.6)'); gr.addColorStop(1, 'rgba(255,190,120,0)'); s.fillStyle = gr; s.fillRect(0, 0, 32, 32) }
  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onToggle: (s) => { on = s.isActive; if (on) tick() } })
  function tick() {
    if (!on) return
    g.clearRect(0, 0, w, h)
    const tm = performance.now() / 1000
    for (const p of ps) {
      p.y -= p.s * 0.0006; p.x += Math.sin(tm * 0.6 + p.o) * 0.00025
      if (p.y < -0.02) { p.y = 1.02; p.x = Math.random() }
      const a = 0.35 + 0.35 * Math.sin(tm * 2 + p.o)
      g.globalAlpha = a; g.drawImage(spark, p.x * w - p.r * 4, p.y * h - p.r * 4, p.r * 8, p.r * 8)
    }
    requestAnimationFrame(tick)
  }
  tick()
}

/* ================= WebGL scenes (lazy) ================= */
function lazy(trigger: string, init: () => Promise<void>) {
  let done = false
  ScrollTrigger.create({ trigger, start: 'top bottom+=120%', once: true, onEnter: () => { if (!done) { done = true; init() } } })
}
const runWhileVisible = (trigger: string, api: { start(): void; stop(): void }) =>
  ScrollTrigger.create({ trigger, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? api.start() : api.stop()) })

function setupMap() {
  const N = STEPS.length
  const onStep = (p: number) => {
    const i = Math.round(p * (N - 1))
    if (i !== mapStep) { mapStep = i; renderCard(i) }
    gsap.set('.m3-head', { opacity: 1 - Math.min(1, p * (N - 1) * 1.6), y: -p * 400 })
  }
  let api: { setProgress(p: number): void } | null = null
  mapST = ScrollTrigger.create({
    trigger: '#places', start: 'top top', end: () => '+=' + innerHeight * (N - 1) * 0.6,
    pin: '.m3-pin', scrub: true, anticipatePin: 1,
    onUpdate: (s) => { api?.setProgress(s.progress); onStep(s.progress) },
  })
  onStep(0)
  if (!glOK) return
  lazy('#places', async () => {
    const { createMap } = await import('./gl/map3d')
    const m = await createMap($('[data-map3d]'), $('[data-m3-labels]'), mobile ? STEPS.map((x) => ({ ...x, d: x.d * (x.id ? 1.8 : 2.3) })) : STEPS, mobile, MINIS)
    api = m; m.setProgress(mapST!.progress)
    runWhileVisible('#places', m)
    if (ScrollTrigger.isInViewport('#places')) m.start()
  })
}

function setupGiza() {
  const chs = $$('.gz-ch').map((el) => { const [a, b] = el.dataset.ch!.split(' ').map(Number); return { el, a, b } })
  const clock = $('[data-gz-clock]'), bar = $('[data-gz-prog]')
  const show = (p: number) => {
    for (const c of chs) {
      const k = Math.min(1, Math.max(0, (p - c.a) / 0.05)) * Math.min(1, Math.max(0, (c.b - p) / 0.05))
      c.el.style.opacity = String(k); c.el.style.transform = `translate3d(0, ${(1 - k) * 40}px, 0)`
      c.el.style.visibility = k > 0.01 ? 'visible' : 'hidden'
    }
    const min = Math.round(930 + p * 380)
    clock.textContent = `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
    bar.style.transform = `scaleY(${p})`
  }
  // Real photographs from afternoon to night, cross-faded with a slow push-in (opacity and transform only).
  const layers = $$<HTMLImageElement>('[data-gz]')
  const at = [0, 0.2, 0.44, 0.66, 0.88]
  const stars = $('.gz-stars')
  const sm = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
  const paint = (p: number) => {
    layers.forEach((im, i) => {
      const o = i === 0 ? 1 : sm(at[i] - 0.07, at[i] + 0.03, p)
      const next = at[i + 1] ?? 1.15
      const local = Math.min(1, Math.max(0, (p - at[i] + 0.07) / (next - at[i] + 0.1)))
      im.style.opacity = String(o)
      im.style.transform = `scale(${(1.14 - local * 0.12).toFixed(4)})`
      im.style.visibility = o > 0.001 ? 'visible' : 'hidden'
    })
    stars.style.opacity = String(sm(0.6, 0.72, p))
  }
  ScrollTrigger.create({
    trigger: '#giza', start: 'top top', end: () => '+=' + innerHeight * 3.2,
    pin: '.gz-pin', scrub: true, anticipatePin: 1,
    onUpdate: (s) => { show(s.progress); paint(s.progress) },
  })
  show(0); paint(0)
  const sky = Array.from({ length: 140 }, () => `${(Math.random() * 100).toFixed(2)}vw ${(Math.random() * 48).toFixed(2)}vh 0 ${Math.random() < 0.2 ? 1 : 0}px rgba(255,255,255,${(0.4 + Math.random() * 0.6).toFixed(2)})`)
  stars.style.boxShadow = sky.join(',')
}

function setupWater() {
  let api: { setZoom(z: number): void } | null = null
  ScrollTrigger.create({
    trigger: '#nile', start: 'top top', end: () => '+=' + innerHeight * 1.2,
    pin: '.nl-pin', scrub: true,
    onUpdate: (s) => {
      api?.setZoom(s.progress * 0.14)
      gsap.set('.nl-copy', { y: -s.progress * 120, opacity: 1 - Math.max(0, s.progress - 0.6) * 2.5 })
    },
  })
  if (!glOK) return
  lazy('#nile', async () => {
    const { createWater } = await import('./gl/water')
    const w = createWater($('[data-water]'), img('cruise'), { horizon: 0.575, mask: 'img/p/cruise-water.png' })
    api = w
    runWhileVisible('#nile', w)
    if (ScrollTrigger.isInViewport('#nile')) w.start()
  })
}

/* ================= motion ================= */
const loader = $('[data-loader]')
setupMap()
setupGiza()
setupWater()

if (reduce) {
  loader.remove()
  document.documentElement.classList.add('reduced')
} else {
  const ease = 'expo.out'
  dust()
  const front = $('[data-caravan]')
  if (getComputedStyle(front).display !== 'none') {
    const toggle = caravan(front, 'img/p/camels.mp4')
    if (toggle) {
      document.addEventListener('visibilitychange', toggle)
      // the caravan crosses the dune slowly, fading in and out at either end
      const walk = $('.h-walk')
      const go = () => gsap.timeline({ repeat: -1 })
        .fromTo(walk, { xPercent: 22 }, { xPercent: -22, duration: 26, ease: 'none' }, 0)
        .fromTo(walk, { opacity: 0 }, { opacity: 1, duration: 2.5, ease: 'none' }, 0)
        .to(walk, { opacity: 0, duration: 2.5, ease: 'none' }, 23.5)
      const wait = new MutationObserver(() => { if (front.classList.contains('live')) { wait.disconnect(); gsap.timeline().to(walk, { opacity: 0, duration: 0.6 }).add(go) } })
      wait.observe(front, { attributes: true, attributeFilter: ['class'] })
    }
  }
  gsap.timeline({ defaults: { ease } })
    .from('.loader-line', { scaleX: 0, duration: 0.7, ease: 'power3.inOut' })
    .from('.loader-mark b', { y: 20, opacity: 0, duration: 0.6 }, '-=0.3')
    .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, '+=0.15')
    .set(loader, { display: 'none' })
    .from('.h-bg, .h-fg, .h-front', { scale: 1.22, duration: 2.4, ease: 'power3.out' }, '<')
    .from('.h-word span', { yPercent: 115, duration: 1.8, stagger: 0.09, ease: 'expo.out' }, '<0.3')
    .from('.hero-copy > *', { y: 30, opacity: 0, duration: 1, stagger: 0.08 }, '<0.5')
    .from('.hero-stats > div', { y: 24, opacity: 0, duration: 0.9, stagger: 0.07 }, '<0.1')
    .from('.nav', { y: -30, opacity: 0, duration: 0.9 }, '<')
    .from('.hero-tate', { opacity: 0, x: 20, duration: 1 }, '<')
    .add(() => $('.h-word').classList.add('free'), '-=0.2')
    .add(startTimer)

  if (fine) {
    const planes: [string, number][] = [['.h-bg', 8], ['.h-word', 20], ['.h-fg', 32], ['.h-front', 52]]
    const qs = planes.map(([s, d]) => [gsap.quickTo(s, 'x', { duration: 1.2, ease: 'power3' }), gsap.quickTo(s, 'y', { duration: 1.2, ease: 'power3' }), d] as const)
    $('.hero').addEventListener('pointermove', (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5
      qs.forEach(([qx, qy, d]) => { qx(-nx * d); qy(-ny * d * 0.6) })
    })
  }
  // Scroll: the camera pushes toward the pyramids while the word sinks behind them
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.h-word', { yPercent: 55, ease: 'none' }, 0)
    .to('.h-bg', { yPercent: 6, scale: 1.04, ease: 'none' }, 0)
    .to('.h-fg', { scale: 1.12, yPercent: -2, ease: 'none' }, 0)
    .to('.h-front', { scale: 1.3, xPercent: -18, yPercent: 10, ease: 'none' }, 0)
    .to('.hero-ui', { yPercent: -30, opacity: 0, ease: 'none' }, 0)

  gsap.fromTo('.intro-text', { '--p': -20 }, {
    '--p': 120, ease: 'none',
    scrollTrigger: { trigger: '.intro-text', start: 'top 82%', end: 'bottom 40%', scrub: true },
  })

  const mm = gsap.matchMedia()
  mm.add('(min-width: 821px)', () => {
    const track = $('[data-nile-track]')
    const dist = () => Math.max(0, track.scrollWidth - innerWidth)
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#nile-route', start: 'top top', end: () => '+=' + dist(), scrub: 0.8, pin: '.nile-pin', invalidateOnRefresh: true, anticipatePin: 1 } })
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

  if (fine) $$('.btn').forEach((b) => {
    const qx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), qy = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' })
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.18); qy((e.clientY - r.top - r.height / 2) * 0.25) })
    b.addEventListener('pointerleave', () => { qx(0); qy(0) })
  })
}

addEventListener('load', () => {
  ScrollTrigger.refresh()
  // Warm up: fetch the 3D code and the map card photos while the visitor reads the hero.
  const idle = (cb: () => void) => ('requestIdleCallback' in window ? (window as any).requestIdleCallback(cb, { timeout: 1500 }) : setTimeout(cb, 600))
  idle(() => {
    if (glOK) { import('./gl/map3d'); import('./gl/water') }
    ;['hero-s', ...PLACES.filter((p) => p.img).map((p) => p.img + '-s'), 'gizaday', 'sunpyr', 'cruise'].forEach((n) => { const i = new Image(); i.src = img(n) })
    Object.values(MINIS).forEach((m) => { const i = new Image(); i.src = m.src })
    // then everything framed further down, so frames and photos are ready before the visitor gets there
    idle(() => $$<HTMLImageElement>('img[loading="lazy"]').forEach((i) => { i.loading = 'eager' }))
  })
})
