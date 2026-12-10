// Shared frame for every page: nav, mobile menu, footer, language switch, reveal on scroll.
import { protect } from './protect'
import type { Lang, Tx } from './data'

export let lang: Lang = 'ja'
export const setLang = (l: Lang) => { lang = l }
try { if (localStorage.getItem('lang') === 'en') lang = 'en' } catch { /* noop */ }
export const L = (t: Tx | string) => (typeof t === 'string' ? t : t[lang])
export const J = (ja: string, en: string): Tx => ({ ja, en })
export const img = (n: string, small = false) => `img/p/${n}${small ? '-s' : ''}.webp`
export const yen = (n: number) => (lang === 'ja' ? `${n.toLocaleString('ja-JP')}円` : `¥${n.toLocaleString('en-US')}`)
export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[]
export const qs = (k: string) => new URLSearchParams(location.search).get(k)
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export const NAV = [
  { href: 'tours.html', t: J('ツアー', 'Tours') },
  { href: 'places.html', t: J('名所', 'Places') },
  { href: 'planner.html', t: J('オーダーメイド', 'Tailor-made') },
  { href: 'blog.html', t: J('ジャーナル', 'Journal') },
  { href: 'faq.html', t: J('Q&A', 'Q&A') },
]
const CTA = J('申し込む', 'Book now')
const FOOT = [
  { h: J('ツアー', 'Tours'), links: [['tours.html', J('ツアー一覧', 'All tours')], ['tour.html?id=classic', J('クラシック周遊', 'Classic Egypt')], ['tour.html?id=nile', J('ナイル川クルーズ', 'Nile cruise')], ['tour.html?id=private', J('特別許可プライベート', 'Private permit tours')], ['planner.html', J('オーダーメイド（見積もり）', 'Tailor-made planner')], ['options.html', J('オプション', 'Options')]] },
  { h: J('ご旅行の前に', 'Before you go'), links: [['places.html', J('名所ガイド', 'Places')], ['blog.html', J('ジャーナル', 'Journal')], ['faq.html', J('よくある質問', 'FAQ')], ['cancel.html', J('キャンセルポリシー', 'Cancellation policy')], ['apply.html', J('お申し込み', 'Book a tour')], ['contract.html', J('契約書・最終日程表', 'Contract & final schedule')]] },
  { h: J('会社情報', 'Company'), links: [['about.html', J('私たちについて', 'About us')], ['contact.html', J('お問い合わせ', 'Contact')], ['privacy.html', J('プライバシーポリシー', 'Privacy policy')], ['legal.html', J('特定商取引法に基づく表記', 'Legal notice')]] },
] as const

const here = () => location.pathname.split('/').pop() || 'index.html'

function header() {
  const links = NAV.map((n) => `<a href="${n.href}"${here() === n.href ? ' aria-current="page"' : ''}>${L(n.t)}</a>`).join('')
  return `
  <header class="nav scrolled" data-nav>
    <a class="brand" href="index.html" aria-label="Spirit Egypt Tours"><span class="seal" aria-hidden="true">魂</span><span class="brand-name">SPIRIT EGYPT<small>TOURS · スピリット</small></span></a>
    <nav class="nav-links" aria-label="Main">${links}</nav>
    <div class="nav-end">
      <div class="lang" role="group" aria-label="Language"><button type="button" data-lang="ja" aria-pressed="${lang === 'ja'}">JP</button><button type="button" data-lang="en" aria-pressed="${lang === 'en'}">EN</button></div>
      <a class="btn btn-gold btn-sm nav-cta" href="apply.html">${L(CTA)}</a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="${lang === 'ja' ? 'メニュー' : 'Menu'}"><span></span><span></span></button>
    </div>
  </header>
  <div class="mobile-menu" id="mobile-menu" hidden><a href="index.html">${lang === 'ja' ? 'ホーム' : 'Home'}</a>${links}<a class="btn btn-gold" href="apply.html">${L(CTA)}</a></div>`
}

export function footer() {
  const cols = FOOT.map((c) => `<div class="foot-col"><h4>${L(c.h)}</h4>${c.links.map(([h, t]) => `<a href="${h}">${L(t)}</a>`).join('')}</div>`).join('')
  return `
  <footer class="foot">
    <div class="wrap foot-grid">
      <div>
        <a class="brand" href="index.html"><span class="seal" aria-hidden="true">魂</span><span class="brand-name">SPIRIT EGYPT<small>TOURS · スピリット</small></span></a>
        <p class="foot-tag">${lang === 'ja' ? 'エジプト専門の日本語ツアー。許可証・ホテル・移動・入場券を、すべて日本語で手配します。' : 'Japanese-language tours of Egypt. Permits, hotels, transport and tickets, all arranged in Japanese.'}</p>
      </div>
      <nav class="foot-cols" aria-label="Footer">${cols}</nav>
    </div>
    <div class="wrap foot-base"><span>© 2026 Spirit Egypt Tours</span><span>${lang === 'ja' ? '写真: Unsplash・Wikimedia Commons（仮素材）' : 'Photos: Unsplash, Wikimedia Commons (stand-ins)'}</span></div>
  </footer>`
}

/** Mounts the frame around <main data-view> and calls render() now and whenever the language changes. */
export function page(render: () => void, title: (l: Lang) => string) {
  protect()
  const main = $('[data-view]')
  const draw = () => {
    document.documentElement.lang = lang
    document.title = `${title(lang)}｜Spirit Egypt Tours`
    $('[data-shell-top]').innerHTML = header()
    $('[data-shell-foot]').innerHTML = footer()
    render()
    wire()
    reveal(main)
  }
  draw()
  function wire() {
    $$<HTMLButtonElement>('[data-lang]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.lang === lang) return
      lang = b.dataset.lang as Lang
      try { localStorage.setItem('lang', lang) } catch { /* noop */ }
      const y = scrollY; draw(); scrollTo(0, y)
    }))
    const btn = $<HTMLButtonElement>('.menu-btn'), menu = $('#mobile-menu')
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true'
      btn.setAttribute('aria-expanded', String(open)); menu.hidden = !open; document.body.classList.toggle('menu-open', open)
    })
  }
}

/* soft rise-in as blocks enter the view; framed photos stay hidden until loaded */
let io: IntersectionObserver | null = null
export function reveal(root: ParentNode) {
  const els = $$('.rv', root)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return }
  io?.disconnect()
  io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io!.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' })
  els.forEach((e) => io!.observe(e))
  $$<HTMLImageElement>('.ph img', root).forEach((im) => {
    const f = im.parentElement!
    if (im.complete && im.naturalWidth) return
    f.classList.add('wait')
    const done = () => { f.classList.remove('wait'); f.classList.add('shown') }
    im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true })
  })
}
