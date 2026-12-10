// Preview protection for the UI concept.
// No web page can truly stop screenshots; this marks every capture as a
// Mirassoft concept and deters casual copying, saving and printing.

const OWNER = 'MIRASSOFT'
const LABEL = 'UI CONCEPT · CONFIDENTIAL PREVIEW'
const FOR = 'Prepared for Spirit Egypt Tours'

function stamp(): string {
  const d = new Date()
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="300">
    <g transform="rotate(-24 230 150)" font-family="Helvetica,Arial,sans-serif" text-anchor="middle" stroke="rgba(255,255,255,.16)" stroke-width=".8">
      <text x="230" y="140" font-size="26" font-weight="700" letter-spacing="8" fill="rgba(29,26,23,.11)">${OWNER}</text>
      <text x="230" y="166" font-size="11" letter-spacing="3" fill="rgba(29,26,23,.11)">${LABEL}</text>
      <text x="230" y="184" font-size="10" letter-spacing="2" fill="rgba(29,26,23,.09)">${FOR} · ${date}</text>
    </g></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

function mountWatermark() {
  const bg = stamp()
  const make = () => {
    const el = document.createElement('div')
    el.setAttribute('data-wm', '')
    el.setAttribute('aria-hidden', 'true')
    el.style.cssText = `position:fixed;inset:0;z-index:2147483646;pointer-events:none;background-image:${bg};background-repeat:repeat`
    const badge = document.createElement('div')
    badge.textContent = 'UI Concept · Mirassoft'
    badge.style.cssText = 'position:fixed;left:12px;bottom:12px;padding:6px 10px;font:500 11px/1 system-ui,sans-serif;letter-spacing:.06em;color:#f3ede2;background:rgba(29,26,23,.78);border-radius:2px'
    el.appendChild(badge)
    document.body.appendChild(el)
    return el
  }
  let wm = make()
  // Put it back if someone removes or hides it.
  const guard = () => {
    const cs = wm.isConnected ? getComputedStyle(wm) : null
    if (!cs || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 1) {
      wm.remove()
      wm = make()
    }
  }
  new MutationObserver(guard).observe(document.body, { childList: true, subtree: false, attributes: true })
  setInterval(guard, 1500)
}

function blockCopying() {
  const stop = (e: Event) => e.preventDefault()
  document.addEventListener('contextmenu', stop)
  document.addEventListener('copy', stop)
  document.addEventListener('cut', stop)
  document.addEventListener('dragstart', stop)
  document.addEventListener('selectstart', stop)
  document.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase()
    const mod = e.ctrlKey || e.metaKey
    if (
      k === 'f12' ||
      (mod && ['s', 'u', 'p', 'c', 'a'].includes(k)) ||
      (mod && e.shiftKey && ['i', 'j', 'c', 's'].includes(k)) ||
      (e.metaKey && e.altKey && ['i', 'j', 'u'].includes(k))
    ) {
      e.preventDefault()
      e.stopPropagation()
    }
  }, true)
}

function veilWhenAway() {
  const veil = document.createElement('div')
  veil.setAttribute('data-veil', '')
  veil.innerHTML = '<div><b>Mirassoft</b><span>UI concept preview · 保護されたプレビュー · معاينة محمية</span></div>'
  document.body.appendChild(veil)
  const on = () => document.documentElement.classList.add('veiled')
  const off = () => document.documentElement.classList.remove('veiled')
  document.addEventListener('visibilitychange', () => (document.hidden ? on() : off()))
  document.addEventListener('keyup', (e) => {
    if (e.key === 'PrintScreen') {
      on()
      navigator.clipboard?.writeText('').catch(() => {})
      setTimeout(off, 1500)
    }
  })
  // Capture shortcuts start with Win/Cmd or Alt (Win+Shift+S, Cmd+Shift+3/4/5, Alt+PrtSc): the veil goes up as soon as
  // one is pressed and drops the instant it is released, so ordinary shortcuts only blink it while the key is down.
  // With Shift in the combination (a screenshot shortcut) it stays up a little longer, until the capture is done.
  const CAPTURE = ['Meta', 'OS', 'Alt', 'PrintScreen', 'F13']
  let shot = false, timer = 0
  document.addEventListener('keydown', (e) => {
    if (!(CAPTURE.includes(e.key) || e.metaKey || e.altKey)) return
    if (e.shiftKey && (e.metaKey || e.key === 'Meta' || e.key === 'OS')) shot = true
    clearTimeout(timer); on()
  }, true)
  document.addEventListener('keyup', (e) => {
    if (!CAPTURE.includes(e.key)) return
    clearTimeout(timer)
    if (shot) { shot = false; timer = window.setTimeout(off, 1200) } else off()
  }, true)
}

// Watermark, copy blocking and the away-veil (shown on tab switch and capture keys).
// Automated browsers (AI agents, scrapers, headless capture tools) get the veil and nothing else.
function automated() {
  const n = navigator as Navigator & { webdriver?: boolean }
  const ua = n.userAgent
  return !!n.webdriver || /HeadlessChrome|PhantomJS|Puppeteer|Playwright|Selenium|GPTBot|ChatGPT|Claude|Anthropic|Perplexity|Bytespider|CCBot|Gemini/i.test(ua)
    || ('_phantom' in window) || ('callPhantom' in window) || ('__nightmare' in window) || ('domAutomation' in window)
}

export function protect(opts: { watermark?: boolean; veil?: boolean } = {}) {
  if (automated()) {
    document.documentElement.classList.add('veiled', 'locked')
    const lock = () => { document.body.innerHTML = '<div data-veil><div><b>Mirassoft</b><span>Protected preview</span></div></div>' }
    document.body ? lock() : addEventListener('DOMContentLoaded', lock)
    throw new Error('protected')
  }
  if (opts.watermark) mountWatermark()
  blockCopying()
  if (opts.veil) veilWhenAway()
}
