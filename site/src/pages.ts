// Inner pages. Each HTML file sets <body data-page="..."> and this module renders it.
import './style.css'
import './sub.css'
import { BORDER, NILE, ROSETTA, DAMIETTA, proj, W, H } from './map'
import { PLACES, TOURS, OPTIONS, CANCEL, CANCEL_NOTES, FAQ, POSTS, CATS, PRICING, place, tour, type Tour, type PlaceInfo, type Tx } from './data'
import { page, lang, L, J, img, yen, $, $$, qs, esc } from './shell'

const view = () => $('[data-view]')
const ar = '<i class="arrow" aria-hidden="true"></i>'

/* ---------- shared pieces ---------- */
function hero(o: { label: Tx; title: Tx; lead?: Tx; im?: string; crumbs?: [string, Tx][] }) {
  const crumbs = o.crumbs ? `<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${L(J('ホーム', 'Home'))}</a>${o.crumbs.map(([h, t]) => (h ? `<a href="${h}">${L(t)}</a>` : `<span>${L(t)}</span>`)).join('')}</nav>` : ''
  return `<section class="phero${o.im ? '' : ' plain'}">
    ${o.im ? `<img class="phero-bg" src="${img(o.im)}" alt="" decoding="async" fetchpriority="high">` : ''}
    <div class="phero-shade"></div>
    <div class="wrap phero-ui">${crumbs}<p class="label">${L(o.label)}</p><h1 class="h2">${L(o.title)}</h1>${o.lead ? `<p class="phero-lead">${L(o.lead)}</p>` : ''}</div>
  </section>`
}
const head = (label: Tx, title: Tx, lead?: Tx) => `<div class="sec-head rv"><p class="label">${L(label)}</p><h2 class="h3x">${L(title)}</h2>${lead ? `<p class="sec-lead">${L(lead)}</p>` : ''}</div>`
const ph = (name?: string, alt = '') => (name ? `<figure class="ph"><img src="${img(name)}" alt="${esc(alt)}" loading="lazy" decoding="async"></figure>` : `<figure class="ph none"><span>${L(J('写真準備中', 'Photo coming soon'))}</span></figure>`)
const effort = (n: number) => `<span class="dots" aria-label="${n}/3">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`
const effortName = (n: number) => L([J('ゆったり', 'Easy'), J('ふつう', 'Moderate'), J('しっかり歩く', 'Active')][n - 1])
const priceFrom = (t: Tour) => (t.price ? `<b>${yen(t.price)}〜</b><small>${L(J('1名あたり', 'per person'))}</small>` : `<b>${L(J('シミュレーターで算出', 'See the planner'))}</b>`)

function tourCard(t: Tour, i: number) {
  return `<a class="tour rv" href="tour.html?id=${t.id}">
    <img src="${img(t.img)}" alt="" loading="lazy" decoding="async">
    <span class="tour-no">${String(i + 1).padStart(2, '0')}</span>
    <div class="tour-info"><p class="tour-d">${L(t.daysLabel)}</p><h3>${L(t.name)}</h3><p class="tour-t">${L(t.catch)}</p>
      <p class="tour-foot"><span>${t.price ? `${yen(t.price)}〜` : L(J('お見積もり', 'Quote'))}</span><span class="go"><span>${L(J('詳しく見る', 'View tour'))}</span>${ar}</span></p></div></a>`
}
function placeCard(p: PlaceInfo) {
  return `<a class="pcard rv" href="place.html?id=${p.id}">${ph(p.img, L(p.name))}<div class="pcard-b"><p class="pcard-k">${L(p.area)}</p><h3>${L(p.name)}</h3><p>${L(p.lead)}</p></div></a>`
}

// label offsets so neighbouring places never overlap: [dx, dy, anchor at end]
const LBL: Record<string, [number, number, boolean]> = {
  alex: [-10, -6, true], gem: [10, -7, false], cairo: [10, 12, false], luxor: [-10, 12, true], karnak: [10, 4, false], valley: [-10, -6, true], sinai: [-10, -8, true],
}
/** Gold-line map of Egypt drawn from the real border; pins link to place pages. */
function egyptMap(focus: string[] = [], link = true) {
  const pth = (pts: [number, number][], close = false) => pts.map((p, i) => { const [x, y] = proj(p); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}` }).join('') + (close ? 'Z' : '')
  const pins = PLACES.map((p) => {
    const [x, y] = proj(p.ll), on = focus.includes(p.id), dim = focus.length && !on
    const [dx, dy, end] = LBL[p.id] ?? [10, 4, false]
    const inner = `<circle class="pin-ring" cx="${x}" cy="${y}" r="9"/><circle class="pin-dot" cx="${x}" cy="${y}" r="3.6"/><text x="${x + dx}" y="${y + dy}"${end ? ' text-anchor="end"' : ''}>${esc(L(p.name))}</text>`
    return link ? `<a href="place.html?id=${p.id}" class="pin${on ? ' on' : ''}${dim ? ' dim' : ''}">${inner}</a>` : `<g class="pin${on ? ' on' : ''}${dim ? ' dim' : ''}">${inner}</g>`
  }).join('')
  return `<svg class="emap" viewBox="0 0 ${W} ${H}" role="img" aria-label="${L(J('エジプトの地図', 'Map of Egypt'))}">
    <defs><linearGradient id="eg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a3a3f"/><stop offset="1" stop-color="#0c2328"/></linearGradient></defs>
    <path class="emap-land" d="${pth(BORDER as [number, number][], true)}"/>
    <path class="emap-nile" d="${pth(NILE as [number, number][])}"/><path class="emap-nile" d="${pth(ROSETTA as [number, number][])}"/><path class="emap-nile" d="${pth(DAMIETTA as [number, number][])}"/>
    ${pins}</svg>`
}

/* ---------- tours ---------- */
function toursPage() {
  view().innerHTML = hero({ label: J('ツアー', 'Tours'), title: J('旅のかたちを選ぶ', 'Choose how you travel'), lead: J('はじめてのエジプトから、許可が必要な特別な遺跡まで。すべて日本語ガイド付きです。', 'From a first visit to sites that need special permits. Every tour has a Japanese-speaking guide.'), im: 'orangepyr', crumbs: [['', J('ツアー', 'Tours')]] }) + `
  <section class="sec"><div class="wrap"><div class="tour-grid">${TOURS.map(tourCard).join('')}</div></div></section>
  <section class="sec alt"><div class="wrap">${head(J('くらべる', 'Compare'), J('ツアー早見表', 'Tours at a glance'))}
    <div class="tbl-wrap rv"><table class="tbl"><thead><tr><th>${L(J('ツアー', 'Tour'))}</th><th>${L(J('日数', 'Length'))}</th><th>${L(J('料金（1名）', 'Price pp'))}</th><th>${L(J('ベストシーズン', 'Best season'))}</th><th>${L(J('歩く量', 'Effort'))}</th><th>${L(J('最大人数', 'Max group'))}</th></tr></thead>
    <tbody>${TOURS.map((t) => `<tr><td><a href="tour.html?id=${t.id}">${L(t.name)}</a></td><td>${L(t.daysLabel)}</td><td>${t.price ? yen(t.price) + '〜' : L(J('お見積もり', 'Quote'))}</td><td>${L(t.season)}</td><td>${effort(t.effort)}</td><td>${L(t.max)}</td></tr>`).join('')}</tbody></table></div>
  </div></section>${ctaBand()}`
}

function ctaBand() {
  return `<section class="band"><div class="wrap band-in rv"><div><p class="label">${L(J('ご相談・お申し込み', 'Questions & booking'))}</p><h2 class="h3x">${L(J('日程が決まっていなくても、まずはご相談ください。', 'No dates yet? Talk to us anyway.'))}</h2></div>
    <div class="band-btns"><a class="btn btn-gold" href="apply.html"><span>${L(J('申し込む', 'Book now'))}</span>${ar}</a><a class="btn btn-glass" href="planner.html">${L(J('費用をシミュレーション', 'Estimate the cost'))}</a></div></div></section>`
}

/* ---------- tour template ---------- */
function tourPage() {
  const t = tour(qs('id') || '') ?? TOURS[0]
  const sec = (n: number, label: Tx, title: Tx, body: string, id = '') => `<section class="tsec rv"${id ? ` id="${id}"` : ''}><div class="tsec-h"><span class="tsec-n">${String(n).padStart(2, '0')}</span><div><p class="label">${L(label)}</p><h2 class="h3x">${L(title)}</h2></div></div><div class="tsec-b">${body}</div></section>`
  const itin = t.itinerary.map((d, i) => `<div class="day"><div class="day-h"><b>${t.id === 'free' ? '' : `DAY ${i + 1}`}</b><h3>${L(d.title)}</h3></div>
    <table class="tbl itin"><thead><tr><th>${L(J('時間', 'Time'))}</th><th>${L(J('場所・内容', 'Place'))}</th><th>${L(J('移動手段', 'Transport'))}</th></tr></thead><tbody>${d.rows.map((r) => `<tr><td>${esc(r.time === '夜' && lang === 'en' ? 'Evening' : r.time || '—')}</td><td>${L(r.place)}</td><td>${L(r.move)}</td></tr>`).join('')}</tbody></table></div>`).join('')
  const places = t.places.length ? `<div class="pgrid">${t.places.map((id) => placeCard(place(id)!)).join('')}</div>` : `<p>${L(J('シミュレーターで選んだ名所が入ります。', 'The places you choose in the planner go here.'))}</p><a class="btn btn-glass" href="planner.html">${L(J('名所を選ぶ', 'Choose places'))}</a>`
  const list = (xs: Tx[], cls: string) => `<ul class="ticks ${cls}">${xs.map((x) => `<li>${L(x)}</li>`).join('')}</ul>`
  const permits = `<table class="tbl"><thead><tr><th>${L(J('許可・手続き', 'Permit'))}</th><th>${L(J('取得にかかる期間（目安）', 'Lead time (approx.)'))}</th></tr></thead><tbody>${t.permits.map((p) => `<tr><td>${L(p.name)}</td><td>${L(p.lead)}</td></tr>`).join('')}</tbody></table>`
  const cancel = `<table class="tbl"><tbody>${CANCEL.slice(0, 4).map((c) => `<tr><td>${L(c.when)}</td><td>${L(c.fee)}</td></tr>`).join('')}</tbody></table><a class="more" href="cancel.html">${L(J('キャンセルポリシー全文を見る', 'Read the full cancellation policy'))} ${ar}</a>`
  const faq = t.faq.map((f) => `<details class="qa"><summary>${L(f.q)}</summary><p>${L(f.a)}</p></details>`).join('')
  const gallery = `<div class="gal">${t.gallery.map((g) => ph(g)).join('')}</div>`
  const similar = `<div class="tour-grid three">${t.similar.map((id) => tourCard(tour(id)!, TOURS.findIndex((x) => x.id === id))).join('')}</div>`
  const applyHref = t.id === 'free' ? 'planner.html' : `apply.html?tour=${t.id}`

  view().innerHTML = `
  <section class="thero">
    <img class="phero-bg" src="${img(t.img)}" alt="" decoding="async" fetchpriority="high"><div class="phero-shade"></div>
    <div class="wrap thero-ui">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${L(J('ホーム', 'Home'))}</a><a href="tours.html">${L(J('ツアー', 'Tours'))}</a><span>${L(t.name)}</span></nav>
      <p class="label">${L(t.daysLabel)}</p><h1 class="h2">${L(t.name)}</h1><p class="phero-lead">${L(t.catch)}</p>
    </div>
  </section>
  <div class="wrap tour-layout">
    <aside class="summary glass rv" aria-label="${L(J('ツアー概要', 'Tour summary'))}">
      <p class="sum-price">${L(J('料金', 'Price'))}<span>${priceFrom(t)}</span></p>
      <dl>
        <div><dt>${L(J('日数', 'Length'))}</dt><dd>${L(t.daysLabel)}</dd></div>
        <div><dt>${L(J('ベストシーズン', 'Best season'))}</dt><dd>${L(t.season)}</dd></div>
        <div><dt>${L(J('歩く量', 'Effort'))}</dt><dd>${effort(t.effort)} ${effortName(t.effort)}</dd></div>
        <div><dt>${L(J('最大人数', 'Max group'))}</dt><dd>${L(t.max)}</dd></div>
      </dl>
      <a class="btn btn-gold full" href="${applyHref}"><span>${L(t.id === 'free' ? J('費用を計算する', 'Estimate the cost') : J('申し込む', 'Book this tour'))}</span>${ar}</a>
      <a class="btn btn-glass full" href="contact.html">${L(J('質問する', 'Ask a question'))}</a>
    </aside>
    <div class="tour-main">
      ${sec(1, J('日程', 'Itinerary'), J('行程表', 'Day by day'), itin + (t.id === 'free' ? `<a class="btn btn-gold" href="planner.html"><span>${L(J('シミュレーターで組み立てる', 'Build it in the planner'))}</span>${ar}</a>` : `<p class="note">${L(J('行程は一例です。日数と行き先は変更できます。', 'This is a sample itinerary; days and places can change.'))}</p>`), 'itinerary')}
      ${sec(2, J('訪れる場所', 'Places'), J('訪れる名所', 'Where you go'), places)}
      ${sec(3, J('料金に含まれるもの', 'Included'), J('料金に含まれるもの', 'What the price includes'), list(t.includes, 'yes'))}
      ${sec(4, J('含まれないもの', 'Not included'), J('料金に含まれないもの', 'What it does not include'), list(t.excludes, 'no'))}
      ${sec(5, J('ガイド', 'Guide'), J('ガイドと対応言語', 'Guide and languages'), `<p>${L(t.guide)}</p><p class="chips">${t.languages.map((x) => `<span>${L(x)}</span>`).join('')}</p>`)}
      ${sec(6, J('許可', 'Permits'), J('必要な許可と取得期間', 'Permits and lead times'), permits)}
      ${sec(7, J('キャンセル', 'Cancellation'), J('キャンセル料（抜粋）', 'Cancellation fees (summary)'), cancel)}
      ${sec(8, J('ご注意', 'Good to know'), J('このツアーの注意事項', 'Before you go'), list(t.warnings, 'warn'))}
      ${sec(9, J('Q&A', 'Q&A'), J('このツアーのよくある質問', 'Questions about this tour'), faq + `<a class="more" href="faq.html">${L(J('すべての質問を見る', 'All questions'))} ${ar}</a>`)}
      ${sec(10, J('ギャラリー', 'Gallery'), J('写真', 'Photos'), gallery)}
    </div>
  </div>
  <section class="sec alt"><div class="wrap">${head(J('こちらもおすすめ', 'You may also like'), J('似ているツアー', 'Similar tours'))}${similar}</div></section>
  <a class="sticky-cta btn btn-gold" href="${applyHref}"><span>${L(t.id === 'free' ? J('費用を計算する', 'Estimate the cost') : J('申し込む', 'Book now'))}</span>${ar}</a>`
  document.body.classList.add('has-sticky')
}

/* ---------- places ---------- */
function placesPage() {
  view().innerHTML = hero({ label: J('名所', 'Places'), title: J('エジプトの名所', 'Places in Egypt'), lead: J('地図の名所を選ぶと、見どころ・ベストシーズン・アクセス・許可の有無がわかります。', 'Pick a place on the map for highlights, best season, access and permits.'), im: 'karnak2', crumbs: [['', J('名所', 'Places')]] }) + `
  <section class="sec"><div class="wrap places-top"><div class="map-box glass rv">${egyptMap()}</div>
    <div class="rv"><p class="label">${L(J('名所の地図', 'Map'))}</p><h2 class="h3x">${L(J('ナイルに沿って、南へ。', 'South, along the Nile.'))}</h2><p class="sec-lead">${L(J('カイロからアブシンベルまでは約1,200km。名所はナイル川沿いに集まり、西には砂漠のオアシス、東には紅海とシナイ半島が広がります。', 'Cairo to Abu Simbel is about 1,200 km. Most sites follow the Nile; desert oases lie west, the Red Sea and Sinai east.'))}</p>
    <a class="btn btn-glass" href="index.html#places">${L(J('3Dマップで見る', 'See the 3D map'))}</a></div></div></section>
  <section class="sec alt"><div class="wrap">${head(J('すべての名所', 'All places'), J('名所ガイド', 'Place guide'))}<div class="pgrid">${PLACES.map(placeCard).join('')}</div></div></section>`
}

function placePage() {
  const p = place(qs('id') || '') ?? PLACES[0]
  const tours = TOURS.filter((t) => t.places.includes(p.id))
  const facts: [Tx, Tx][] = [[J('ベストシーズン・時間', 'Best time'), p.best], [J('見学時間の目安', 'Time needed'), p.duration], [J('アクセス', 'Getting there'), p.access], [J('許可', 'Permit'), J((p.permit.need ? '必要　' : '不要　') + p.permit.note.ja, (p.permit.need ? 'Required. ' : 'Not required. ') + p.permit.note.en)]]
  view().innerHTML = hero({ label: p.area, title: p.name, lead: p.lead, im: p.img, crumbs: [['places.html', J('名所', 'Places')], ['', p.name]] }) + `
  <section class="sec"><div class="wrap place-grid">
    <div class="place-main">
      <article class="rv"><p class="label">${L(J('歴史', 'History'))}</p><h2 class="h3x">${L(J('どんな場所？', 'About this place'))}</h2><p class="prose">${L(p.history)}</p></article>
      <article class="rv"><p class="label">${L(J('見どころ', 'Highlights'))}</p><h2 class="h3x">${L(J('ここで見るもの', 'What to see'))}</h2><ol class="hl">${p.highlights.map((h, i) => `<li><b>${String(i + 1).padStart(2, '0')}</b>${L(h)}</li>`).join('')}</ol></article>
      <article class="rv"><p class="label">${L(J('基本情報', 'Practical'))}</p><dl class="facts">${facts.map(([k, v]) => `<div><dt>${L(k)}</dt><dd>${L(v)}</dd></div>`).join('')}</dl></article>
      ${p.credit ? `<p class="note">${esc(p.credit)}</p>` : ''}
    </div>
    <aside class="place-side">
      <div class="map-box glass rv">${egyptMap([p.id])}</div>
      <div class="glass side-card rv"><p class="label">${L(J('この名所に行くツアー', 'Tours that go here'))}</p>
        ${tours.length ? tours.map((t) => `<a class="side-tour" href="tour.html?id=${t.id}"><span>${L(t.name)}</span><small>${L(t.daysLabel)}</small>${ar}</a>`).join('') : `<p class="note">${L(J('オーダーメイドで組み込めます。', 'Add it to a tailor-made trip.'))}</p>`}
        <a class="btn btn-gold full" href="planner.html?add=${p.id}"><span>${L(J('オーダーメイドに追加', 'Add to a tailor-made trip'))}</span>${ar}</a></div>
    </aside>
  </div></section>`
}

/* ---------- planner (free programme) ---------- */
type Plan = { days: number; people: number; lang: string; hotel: number; places: string[] }
export function estimate(pl: Plan) {
  const ps = pl.places.map(place).filter(Boolean) as PlaceInfo[]
  const nights = Math.max(0, pl.days - 1)
  const rows: { k: Tx; v: number }[] = []
  rows.push({ k: J(`ホテル（${pl.hotel}つ星・${nights}泊×${pl.people}名）`, `Hotels (${pl.hotel}-star, ${nights} nights × ${pl.people})`), v: PRICING.hotel[pl.hotel] * nights * pl.people })
  rows.push({ k: J(`${pl.lang === 'ja' ? '日本語' : '英語'}ガイド（${pl.days}日）`, `${pl.lang === 'ja' ? 'Japanese' : 'English'}-speaking guide (${pl.days} days)`), v: PRICING.guide[pl.lang] * pl.days })
  rows.push({ k: J(`専用車（${pl.days}日）`, `Private car (${pl.days} days)`), v: PRICING.vehicle(pl.people) * pl.days })
  rows.push({ k: J(`食事（朝・昼 ${pl.days}日×${pl.people}名）`, `Meals (breakfast & lunch, ${pl.days} days × ${pl.people})`), v: PRICING.meals * pl.days * pl.people })
  const fees = ps.reduce((s, p) => s + p.fee, 0) * pl.people
  if (fees) rows.push({ k: J(`入場料（${ps.length}か所×${pl.people}名）`, `Entrance fees (${ps.length} places × ${pl.people})`), v: fees })
  if (ps.some((p) => p.far === 'flight')) rows.push({ k: J(`国内線（ルクソール・アスワン方面）×${pl.people}名`, `Domestic flights (Luxor / Aswan) × ${pl.people}`), v: PRICING.flight * pl.people })
  const desertDays = ps.filter((p) => p.far === 'desert').reduce((s, p) => s + p.days, 0)
  if (desertDays) rows.push({ k: J(`4WD・砂漠キャンプ（${desertDays}日）`, `4WD and desert camp (${desertDays} days)`), v: PRICING.desert * desertDays })
  if (ps.some((p) => p.far === 'coast')) rows.push({ k: J(`紅海・シナイへの移動×${pl.people}名`, `Transfer to the Red Sea / Sinai × ${pl.people}`), v: PRICING.coast * pl.people })
  const sub = rows.reduce((s, r) => s + r.v, 0)
  rows.push({ k: J('手配・許可申請・現地サポート料（10%）', 'Planning, permits and support (10%)'), v: Math.round(sub * PRICING.service) })
  const total = Math.round(rows.reduce((s, r) => s + r.v, 0) / 1000) * 1000
  const need = ps.reduce((s, p) => s + p.days, 0) + 1
  return { rows, total, per: Math.round(total / pl.people / 1000) * 1000, need, permits: ps.filter((p) => p.permit.need) }
}
const PKEY = 'se-plan'
function plannerPage() {
  let pl: Plan = { days: 7, people: 2, lang: 'ja', hotel: 4, places: ['cairo', 'gem', 'luxor', 'karnak'] }
  try { const s = localStorage.getItem(PKEY); if (s) pl = { ...pl, ...JSON.parse(s) } } catch { /* noop */ }
  const add = qs('add'); if (add && place(add) && !pl.places.includes(add)) pl.places.push(add)
  view().innerHTML = hero({ label: J('オーダーメイド', 'Tailor-made'), title: J('あなただけの旅を、組み立てる。', 'Build your own trip.'), lead: J('日数・行き先・ガイドの言語・人数を選ぶと、費用の目安がすぐにわかります。', 'Choose days, places, guide language and group size to see an estimate at once.'), im: 'milkyway', crumbs: [['tours.html', J('ツアー', 'Tours')], ['', J('オーダーメイド', 'Tailor-made')]] }) + `
  <section class="sec"><div class="wrap planner">
    <form class="glass form plan-form rv" data-plan>
      <label><span>${L(J('日数', 'Days'))}<output data-o="days"></output></span><input type="range" name="days" min="1" max="16" value="${pl.days}"></label>
      <label><span>${L(J('人数', 'Travellers'))}<output data-o="people"></output></span><input type="range" name="people" min="1" max="14" value="${pl.people}"></label>
      <fieldset class="full"><legend>${L(J('ガイドの言語', 'Guide language'))}</legend><div class="seg">
        <label><input type="radio" name="lang" value="ja"${pl.lang === 'ja' ? ' checked' : ''}><span>${L(J('日本語', 'Japanese'))}</span></label>
        <label><input type="radio" name="lang" value="en"${pl.lang === 'en' ? ' checked' : ''}><span>${L(J('英語', 'English'))}</span></label></div></fieldset>
      <fieldset class="full"><legend>${L(J('ホテルのグレード', 'Hotel grade'))}</legend><div class="seg">
        ${[3, 4, 5].map((h) => `<label><input type="radio" name="hotel" value="${h}"${pl.hotel === h ? ' checked' : ''}><span>${'★'.repeat(h)}</span></label>`).join('')}</div></fieldset>
      <fieldset class="full"><legend>${L(J('行きたい場所', 'Places'))}</legend><div class="picks">
        ${PLACES.map((p) => `<label class="pick"><input type="checkbox" name="places" value="${p.id}"${pl.places.includes(p.id) ? ' checked' : ''}><span><b>${L(p.name)}</b><small>${L(p.area)}・${L(J(`目安${p.days}日`, `about ${p.days} day${p.days > 1 ? 's' : ''}`))}${p.permit.need ? `・${L(J('要許可', 'permit'))}` : ''}</small></span></label>`).join('')}
      </div></fieldset>
    </form>
    <aside class="glass est rv" data-est aria-live="polite"></aside>
  </div></section>`
  const form = $<HTMLFormElement>('[data-plan]')
  const draw = () => {
    const fd = new FormData(form)
    pl = { days: +fd.get('days')!, people: +fd.get('people')!, lang: String(fd.get('lang')), hotel: +fd.get('hotel')!, places: fd.getAll('places').map(String) }
    try { localStorage.setItem(PKEY, JSON.stringify(pl)) } catch { /* noop */ }
    $('[data-o="days"]').textContent = L(J(`${pl.days}日間`, `${pl.days} days`))
    $('[data-o="people"]').textContent = L(J(`${pl.people}名`, `${pl.people}`))
    const e = estimate(pl)
    $('[data-est]').innerHTML = `<p class="label">${L(J('お見積もり（目安）', 'Estimate'))}</p>
      <p class="est-total">${yen(e.total)}<small>${L(J('合計', 'total'))}</small></p>
      <p class="est-per">${L(J('1名あたり', 'Per person'))} <b>${yen(e.per)}</b></p>
      ${e.need > pl.days ? `<p class="est-warn">${L(J(`選んだ名所には約${e.need}日必要です。日数を増やすか、名所を減らしてください。`, `These places need about ${e.need} days. Add days or remove places.`))}</p>` : ''}
      ${e.permits.length ? `<p class="est-warn soft">${L(J('許可が必要な名所：', 'Permits needed: '))}${e.permits.map((p) => L(p.name)).join('、')}${L(J('（申請に約10〜14日）', ' (about 10–14 days to apply)'))}</p>` : ''}
      <table class="tbl est-tbl"><tbody>${e.rows.map((r) => `<tr><td>${L(r.k)}</td><td>${yen(r.v)}</td></tr>`).join('')}</tbody></table>
      <p class="note">${L(J('国際線航空券・ビザ・チップは含みません。金額は目安で、正式なお見積もりは日程確定後にお送りします。', 'Excludes international flights, visa and tips. This is an estimate; the formal quote follows once dates are set.'))}</p>
      <a class="btn btn-gold full" href="apply.html?plan=1"><span>${L(J('この内容で申し込む', 'Book with this plan'))}</span>${ar}</a>`
  }
  form.addEventListener('input', draw)
  draw()
}

/* ---------- options ---------- */
function optionsPage() {
  view().innerHTML = hero({ label: J('オプション', 'Options'), title: J('旅に、もうひとつの体験を。', 'Add one more experience.'), lead: J('どのツアーにも追加できるオプションです。お申し込みフォームで選べます。', 'Add any of these to any tour; choose them on the booking form.'), im: 'balloons', crumbs: [['', J('オプション', 'Options')]] }) + `
  <section class="sec"><div class="wrap ogrid">${OPTIONS.map((o) => `<article class="ocard glass rv">${ph(o.img, L(o.name))}<div class="ocard-b"><h3>${L(o.name)}</h3><p>${L(o.desc)}</p><p class="ocard-p"><b>${yen(o.price)}</b><small>／${L(o.unit)}</small></p></div></article>`).join('')}</div>
  <p class="note wrap-note">${L(J('料金は目安です。季節・人数により変わることがあります。', 'Prices are indicative and can vary by season and group size.'))}</p></section>${ctaBand()}`
}

/* ---------- cancellation ---------- */
function cancelPage() {
  view().innerHTML = hero({ label: J('ご旅行条件', 'Terms'), title: J('キャンセルポリシー', 'Cancellation policy'), lead: J('ご契約後にお客様のご都合で取り消す場合、以下の取消料をいただきます。', 'If you cancel after signing, the following fees apply.'), crumbs: [['', J('キャンセルポリシー', 'Cancellation policy')]] }) + `
  <section class="sec"><div class="wrap narrow">
    <div class="tbl-wrap rv"><table class="tbl big"><thead><tr><th>${L(J('取消日', 'When you cancel'))}</th><th>${L(J('取消料', 'Fee'))}</th></tr></thead><tbody>${CANCEL.map((c) => `<tr><td>${L(c.when)}</td><td>${L(c.fee)}</td></tr>`).join('')}</tbody></table></div>
    <ul class="ticks rv">${CANCEL_NOTES.map((n) => `<li>${L(n)}</li>`).join('')}</ul>
    <p class="note rv">${L(J('※本ポリシーはデザイン用のサンプルです。正式な条件は契約書に記載します。', 'Note: this policy is a sample for the design; the binding terms are in your contract.'))}</p>
  </div></section>`
}

/* ---------- FAQ ---------- */
function faqPage() {
  view().innerHTML = hero({ label: J('Q&A', 'Q&A'), title: J('よくある質問', 'Frequently asked questions'), crumbs: [['', J('よくある質問', 'FAQ')]] }) + `
  <section class="sec"><div class="wrap narrow">${FAQ.map((c) => `<div class="faq-cat rv"><h2 class="h3x">${L(c.cat)}</h2>${c.items.map((f) => `<details class="qa"><summary>${L(f.q)}</summary><p>${L(f.a)}</p></details>`).join('')}</div>`).join('')}
  <div class="glass side-card rv"><p>${L(J('ほかにご質問があれば、お気軽にどうぞ。', 'Anything else? Just ask.'))}</p><a class="btn btn-gold" href="contact.html"><span>${L(J('お問い合わせ', 'Contact us'))}</span>${ar}</a></div></div></section>`
}

/* ---------- journal ---------- */
const fmtDate = (d: string) => { const [y, m, dd] = d.split('-'); return lang === 'ja' ? `${y}年${+m}月${+dd}日` : new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) }
export const postCard = (p: typeof POSTS[number]) => `<a class="post rv" href="post.html?id=${p.id}">${ph(p.img)}<div class="post-b"><p class="post-k"><span>${L(CATS[p.cat])}</span><time>${fmtDate(p.date)}</time></p><h3>${L(p.title)}</h3><p>${L(p.lead)}</p></div></a>`
function blogPage() {
  const cat = qs('cat') as keyof typeof CATS | null
  const list = POSTS.filter((p) => !cat || p.cat === cat)
  view().innerHTML = hero({ label: J('ジャーナル', 'Journal'), title: J('エジプトを、もっと知る。', 'Know Egypt better.'), lead: J('習慣と伝統、旅の注意、エジプトと日本のニュースを毎月お届けします。', 'Customs, travel tips and news from Egypt and Japan, every month.'), im: 'nilesun', crumbs: [['', J('ジャーナル', 'Journal')]] }) + `
  <section class="sec"><div class="wrap"><nav class="filters rv" aria-label="Category"><a href="blog.html"${!cat ? ' aria-current="true"' : ''}>${L(J('すべて', 'All'))}</a>${(Object.keys(CATS) as (keyof typeof CATS)[]).map((k) => `<a href="blog.html?cat=${k}"${cat === k ? ' aria-current="true"' : ''}>${L(CATS[k])}</a>`).join('')}</nav>
  <div class="posts">${list.map(postCard).join('')}</div></div></section>`
}
function postPage() {
  const p = POSTS.find((x) => x.id === qs('id')) ?? POSTS[0]
  const more = POSTS.filter((x) => x.id !== p.id).slice(0, 3)
  view().innerHTML = hero({ label: CATS[p.cat], title: p.title, lead: p.lead, im: p.img, crumbs: [['blog.html', J('ジャーナル', 'Journal')], ['', p.title]] }) + `
  <section class="sec"><div class="wrap narrow"><p class="note rv">${fmtDate(p.date)}</p><div class="prose rv">${p.body.map((b) => `<p>${L(b)}</p>`).join('')}</div></div></section>
  <section class="sec alt"><div class="wrap">${head(J('ほかの記事', 'More'), J('あわせて読みたい', 'Read next'))}<div class="posts">${more.map(postCard).join('')}</div></div></section>`
}

/* ---------- booking form → contract ---------- */
export type Booking = { ref: string; created: string; name: string; kana: string; roman: string; email: string; tel: string; start: string; adults: number; kids: number; tour: string; lang: string; hotel: number; options: string[]; diet: string; msg: string; plan?: Plan; signed?: string; signer?: string }
const BKEY = 'se-bookings'
const loadAll = (): Record<string, Booking> => { try { return JSON.parse(localStorage.getItem(BKEY) || '{}') } catch { return {} } }
const saveOne = (b: Booking) => { const all = loadAll(); all[b.ref] = b; try { localStorage.setItem(BKEY, JSON.stringify(all)) } catch { /* noop */ } }

function applyPage() {
  const fromPlan = qs('plan') === '1'
  let plan: Plan | undefined
  if (fromPlan) try { plan = JSON.parse(localStorage.getItem(PKEY) || 'null') ?? undefined } catch { /* noop */ }
  const pre = qs('tour') || (plan ? 'free' : '')
  const min = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10)
  view().innerHTML = hero({ label: J('お申し込み', 'Booking'), title: J('お申し込みフォーム', 'Booking form'), lead: J('内容を確認のうえ、2営業日以内に日本語でご連絡します。送信後、契約書と最終日程表（案）をすぐにご覧いただけます。', 'We reply in Japanese within two business days. After sending, you can view your draft contract and final schedule straight away.'), crumbs: [['', J('お申し込み', 'Booking')]] }) + `
  <section class="sec"><div class="wrap narrow">
    <ol class="steps rv"><li class="on"><b>01</b>${L(J('お申し込み', 'Request'))}</li><li><b>02</b>${L(J('日程・お見積もり', 'Itinerary & quote'))}</li><li><b>03</b>${L(J('契約書・最終日程表', 'Contract & schedule'))}</li><li><b>04</b>${L(J('ご出発', 'Departure'))}</li></ol>
    <form class="glass form big-form rv" data-apply novalidate>
      <h2 class="full fh">${L(J('ご旅行内容', 'Your trip'))}</h2>
      <label class="full"><span>${L(J('ツアー', 'Tour'))} *</span><select name="tour" required>${TOURS.map((t) => `<option value="${t.id}"${pre === t.id ? ' selected' : ''}>${L(t.name)}（${L(t.daysLabel)}）</option>`).join('')}</select></label>
      ${plan ? `<p class="full plan-note">${L(J(`シミュレーターの内容：${plan.days}日間・${plan.people}名・${plan.places.length}か所`, `From the planner: ${plan.days} days, ${plan.people} travellers, ${plan.places.length} places`))}</p>` : ''}
      <label><span>${L(J('出発日', 'Start date'))} *</span><input type="date" name="start" min="${min}" required></label>
      <label><span>${L(J('ガイドの言語', 'Guide language'))}</span><select name="lang"><option value="ja">${L(J('日本語', 'Japanese'))}</option><option value="en">${L(J('英語', 'English'))}</option></select></label>
      <label><span>${L(J('大人', 'Adults'))} *</span><input type="number" name="adults" min="1" max="20" value="${plan?.people ?? 2}" required></label>
      <label><span>${L(J('子ども（12歳未満）', 'Children (under 12)'))}</span><input type="number" name="kids" min="0" max="10" value="0"></label>
      <label class="full"><span>${L(J('ホテルのグレード', 'Hotel grade'))}</span><select name="hotel">${[3, 4, 5].map((h) => `<option value="${h}"${(plan?.hotel ?? 4) === h ? ' selected' : ''}>${'★'.repeat(h)}</option>`).join('')}</select></label>
      <fieldset class="full"><legend>${L(J('オプション', 'Options'))}</legend><div class="picks">${OPTIONS.map((o) => `<label class="pick"><input type="checkbox" name="options" value="${o.id}"><span><b>${L(o.name)}</b><small>${yen(o.price)}／${L(o.unit)}</small></span></label>`).join('')}</div></fieldset>
      <h2 class="full fh">${L(J('代表者さま', 'Lead traveller'))}</h2>
      <label><span>${L(J('お名前（漢字）', 'Full name'))} *</span><input name="name" autocomplete="name" required></label>
      <label><span>${L(J('フリガナ', 'Name reading (kana)'))}</span><input name="kana"></label>
      <label class="full"><span>${L(J('パスポートのローマ字表記', 'Name as in passport'))} *</span><input name="roman" required placeholder="YAMADA HANAKO"></label>
      <label><span>${L(J('メールアドレス', 'Email'))} *</span><input type="email" name="email" autocomplete="email" required></label>
      <label><span>${L(J('電話番号', 'Phone'))}</span><input type="tel" name="tel" autocomplete="tel"></label>
      <label class="full"><span>${L(J('食事制限・アレルギー', 'Diet or allergies'))}</span><input name="diet"></label>
      <label class="full"><span>${L(J('ご要望', 'Requests'))}</span><textarea name="msg" rows="4"></textarea></label>
      <label class="full agree"><input type="checkbox" name="agree" required><span>${L(J('<a href="cancel.html" target="_blank">キャンセルポリシー</a>と<a href="privacy.html" target="_blank">プライバシーポリシー</a>に同意します', 'I agree to the <a href="cancel.html" target="_blank">cancellation policy</a> and the <a href="privacy.html" target="_blank">privacy policy</a>'))} *</span></label>
      <p class="full form-err" data-err hidden></p>
      <button class="btn btn-gold full" type="submit"><span>${L(J('申し込む', 'Send booking request'))}</span>${ar}</button>
      <p class="full note">${L(J('※デザインコンセプトのため、送信内容はこのブラウザ内にのみ保存されます。', 'Note: in this design concept, your request is stored only in this browser.'))}</p>
    </form>
  </div></section>`
  const form = $<HTMLFormElement>('[data-apply]')
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const err = $('[data-err]')
    const bad = $$<HTMLInputElement>('[required]', form).filter((el) => (el.type === 'checkbox' ? !el.checked : !el.value.trim()) || !el.checkValidity())
    $$('.invalid', form).forEach((el) => el.classList.remove('invalid'))
    if (bad.length) { bad.forEach((el) => (el.closest('label') ?? el).classList.add('invalid')); err.hidden = false; err.textContent = L(J('必須項目を入力してください。', 'Please fill in the required fields.')); bad[0].focus(); return }
    const fd = new FormData(form), g = (k: string) => String(fd.get(k) ?? '').trim()
    const d = new Date(), ref = `SE-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
    const b: Booking = { ref, created: d.toISOString(), name: g('name'), kana: g('kana'), roman: g('roman').toUpperCase(), email: g('email'), tel: g('tel'), start: g('start'), adults: +g('adults') || 1, kids: +g('kids') || 0, tour: g('tour'), lang: g('lang'), hotel: +g('hotel') || 4, options: fd.getAll('options').map(String), diet: g('diet'), msg: g('msg'), plan: g('tour') === 'free' ? plan : undefined }
    saveOne(b)
    location.href = `contract.html?ref=${ref}`
  })
}

function sampleBooking(): Booking {
  const s = new Date(Date.now() + 60 * 864e5)
  return { ref: 'SE-SAMPLE', created: new Date().toISOString(), name: '山田 花子', kana: 'ヤマダ ハナコ', roman: 'YAMADA HANAKO', email: 'hanako@example.jp', tel: '090-0000-0000', start: s.toISOString().slice(0, 10), adults: 2, kids: 0, tour: 'classic', lang: 'ja', hotel: 4, options: ['balloon', 'sound'], diet: '', msg: '' }
}

function contractPage() {
  const ref = qs('ref')
  const b = (ref && loadAll()[ref]) || sampleBooking()
  const t = tour(b.tour) ?? TOURS[0]
  const pax = b.adults + b.kids
  const start = new Date(b.start + 'T00:00:00')
  const day = (i: number) => { const d = new Date(start); d.setDate(d.getDate() + i); return lang === 'ja' ? `${d.getMonth() + 1}月${d.getDate()}日（${'日月火水木金土'[d.getDay()]}）` : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) }
  // final schedule: the tour itinerary on real dates, or one built from the planner choices
  let days = t.itinerary
  let lines: { k: Tx; v: number }[] = []
  if (t.id === 'free' && b.plan) {
    const ps = b.plan.places.map(place).filter(Boolean) as PlaceInfo[]
    const built = [{ title: J('到着', 'Arrival'), rows: [{ time: '', place: J('空港でお出迎え・ホテルへ', 'Airport meet and hotel'), move: J('専用車', 'Private car') }] }]
    let flown = false
    ps.forEach((p) => { for (let k = 0; k < p.days; k++) { const fly = p.far === 'flight' && !k && !flown; if (fly) flown = true; built.push({ title: p.name, rows: [{ time: k ? '' : '08:00', place: k ? J('自由時間・周辺観光', 'Free time or nearby sights') : p.highlights[0], move: J(fly ? '国内線・専用車' : p.far === 'desert' ? '4WD' : '専用車', fly ? 'Flight and car' : p.far === 'desert' ? '4WD' : 'Private car') }] }) } })
    while (built.length < b.plan.days - 1) built.push({ title: J('自由日', 'Free day'), rows: [{ time: '', place: J('ご希望に合わせて調整', 'Arranged as you wish'), move: J('—', '—') }] })
    built.push({ title: J('帰国', 'Departure'), rows: [{ time: '', place: J('空港へお送り', 'Airport transfer'), move: J('専用車', 'Private car') }] })
    days = built as Tour['itinerary']
    const e = estimate({ ...b.plan, days: days.length, people: pax, lang: b.lang, hotel: b.hotel })
    lines = e.rows
  } else {
    const per = t.price ?? 0, hotelAdj = b.hotel === 5 ? 0.18 : b.hotel === 3 ? -0.12 : 0
    lines.push({ k: J(`${t.name.ja}　大人${b.adults}名`, `${t.name.en}, ${b.adults} adult${b.adults > 1 ? 's' : ''}`), v: per * b.adults })
    if (b.kids) lines.push({ k: J(`子ども${b.kids}名（大人料金の70%）`, `${b.kids} child${b.kids > 1 ? 'ren' : ''} (70% of adult)`), v: Math.round(per * 0.7) * b.kids })
    if (hotelAdj) lines.push({ k: J(`ホテル${b.hotel}つ星への変更`, `Change to ${b.hotel}-star hotels`), v: Math.round(per * hotelAdj) * pax })
  }
  const opt = b.options.map((id) => OPTIONS.find((o) => o.id === id)!).filter(Boolean)
  opt.forEach((o) => lines.push({ k: o.name, v: o.unit.ja === '1名' ? o.price * pax : o.price }))
  const total = lines.reduce((s, r) => s + r.v, 0)
  const deposit = Math.round(total * 0.3 / 1000) * 1000
  const due = (() => { const d = new Date(start); d.setDate(d.getDate() - 30); return lang === 'ja' ? `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日` : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) })()
  const endDay = day(days.length - 1)
  const sample = b.ref === 'SE-SAMPLE'
  const ARTICLES: [Tx, Tx][] = [
    [J('第1条（契約の成立）', 'Art. 1 (Formation)'), J('本契約は、お客様が本書に同意し、申込金（旅行代金の30%）を当社が受領した時に成立します。', 'This contract is formed when you accept this document and we receive the deposit (30% of the tour price).')],
    [J('第2条（旅行代金の支払い）', 'Art. 2 (Payment)'), J('残金は旅行開始日の30日前までにお支払いください。期日までにお支払いがない場合、当社は契約を解除できます。', 'The balance is due 30 days before departure; if it is not paid, we may cancel the contract.')],
    [J('第3条（旅程の変更）', 'Art. 3 (Changes)'), J('天候、許可の取得状況、遺跡の公開状況により、旅程を変更することがあります。その場合は速やかにお知らせし、同等の内容をご提案します。', 'Weather, permits or site closures may change the schedule; we will tell you promptly and propose an equivalent.')],
    [J('第4条（取消料）', 'Art. 4 (Cancellation)'), J('お客様のご都合による取消しには、別紙キャンセルポリシーの取消料を適用します。', 'Cancellations at your request are charged under the cancellation policy below.')],
    [J('第5条（当社の責任）', 'Art. 5 (Our liability)'), J('当社または手配代行者の故意・過失によりお客様に損害を与えた場合、その損害を賠償します。', 'We compensate damage caused by our own or our suppliers’ intent or negligence.')],
    [J('第6条（旅行保険）', 'Art. 6 (Insurance)'), J('お客様ご自身で海外旅行保険に加入されることを強くおすすめします。', 'We strongly recommend that you buy travel insurance.')],
    [J('第7条（準拠法）', 'Art. 7 (Governing law)'), J('本契約に関する事項は、別途定める旅行条件書に従います。', 'Matters not covered here follow our separate terms of travel.')],
  ]
  view().innerHTML = `
  <section class="sec doc-wrap"><div class="wrap">
    <div class="doc-bar noprint rv"><div><p class="label">${L(J('契約書・最終日程表', 'Contract & final schedule'))}</p>${sample ? `<p class="note">${L(J('※これは見本です。お申し込み後、お客様専用の書類がここに表示されます。', 'This is a sample. After you book, your own documents appear here.'))}</p>` : ''}</div>
      <div class="band-btns"><button class="btn btn-gold" type="button" data-print><span>${L(J('印刷・PDFで保存', 'Print or save as PDF'))}</span>${ar}</button>${sample ? `<a class="btn btn-glass" href="apply.html">${L(J('申し込む', 'Book now'))}</a>` : ''}</div></div>
    <article class="doc">
      <header class="doc-h"><div class="brand"><span class="seal">魂</span><span class="brand-name">SPIRIT EGYPT<small>TOURS · スピリット</small></span></div>
        <dl class="doc-meta"><div><dt>${L(J('お申込番号', 'Reference'))}</dt><dd>${esc(b.ref)}</dd></div><div><dt>${L(J('発行日', 'Issued'))}</dt><dd>${new Date(b.created).toLocaleDateString(lang === 'ja' ? 'ja-JP' : 'en-GB')}</dd></div></dl></header>
      <h1 class="doc-title">${L(J('旅行契約書 兼 最終日程表', 'Travel contract and final schedule'))}</h1>
      <section class="doc-s"><h2>${L(J('1. お客様とご旅行の内容', '1. You and your trip'))}</h2>
        <table class="dt"><tbody>
          <tr><th>${L(J('代表者', 'Lead traveller'))}</th><td>${esc(b.name)}${b.kana ? `（${esc(b.kana)}）` : ''}　${esc(b.roman)}</td></tr>
          <tr><th>${L(J('連絡先', 'Contact'))}</th><td>${esc(b.email)}${b.tel ? '　' + esc(b.tel) : ''}</td></tr>
          <tr><th>${L(J('ツアー', 'Tour'))}</th><td>${L(t.name)}</td></tr>
          <tr><th>${L(J('旅行期間', 'Dates'))}</th><td>${day(0)} 〜 ${endDay}（${L(J(`${days.length}日間`, `${days.length} days`))}）</td></tr>
          <tr><th>${L(J('人数', 'Travellers'))}</th><td>${L(J(`大人${b.adults}名`, `${b.adults} adult(s)`))}${b.kids ? L(J(`・子ども${b.kids}名`, `, ${b.kids} child(ren)`)) : ''}</td></tr>
          <tr><th>${L(J('ガイド', 'Guide'))}</th><td>${b.lang === 'ja' ? L(J('日本語ガイド（全行程同行）', 'Japanese-speaking guide throughout')) : L(J('英語ガイド', 'English-speaking guide'))}</td></tr>
          <tr><th>${L(J('ホテル', 'Hotels'))}</th><td>${'★'.repeat(b.hotel)}</td></tr>
          ${b.diet ? `<tr><th>${L(J('食事の配慮', 'Diet'))}</th><td>${esc(b.diet)}</td></tr>` : ''}
        </tbody></table></section>
      <section class="doc-s"><h2>${L(J('2. 最終日程表', '2. Final schedule'))}</h2>
        <table class="dt sched"><colgroup><col class="w-d"><col class="w-t"><col><col class="w-m"></colgroup><thead><tr><th>${L(J('日付', 'Date'))}</th><th>${L(J('時間', 'Time'))}</th><th>${L(J('場所・内容', 'Place'))}</th><th>${L(J('移動手段', 'Transport'))}</th></tr></thead>
        <tbody>${days.map((d, i) => d.rows.map((r, k) => `<tr>${k ? '' : `<td class="c-d" rowspan="${d.rows.length}"><b>${day(i)}</b><small>${L(d.title)}</small></td>`}<td class="c-t">${esc(r.time === '夜' && lang === 'en' ? 'Evening' : r.time || '—')}</td><td>${L(r.place)}</td><td class="c-m">${L(r.move)}</td></tr>`).join('')).join('')}</tbody></table>
        ${opt.length ? `<p class="doc-note">${L(J('お申込みのオプション：', 'Options booked: '))}${opt.map((o) => L(o.name)).join('、')}</p>` : ''}</section>
      <section class="doc-s"><h2>${L(J('3. 旅行代金', '3. Price'))}</h2>
        <table class="dt price"><tbody>${lines.map((r) => `<tr><td>${L(r.k)}</td><td>${yen(r.v)}</td></tr>`).join('')}<tr class="sum"><td>${L(J('合計（税込）', 'Total'))}</td><td>${yen(total)}</td></tr>
        <tr><td>${L(J('申込金（30%）', 'Deposit (30%)'))}</td><td>${yen(deposit)}</td></tr><tr><td>${L(J(`残金（${due}まで）`, `Balance (by ${due})`))}</td><td>${yen(total - deposit)}</td></tr></tbody></table>
        <div class="doc-cols"><div><h3>${L(J('含まれるもの', 'Included'))}</h3><ul>${t.includes.map((x) => `<li>${L(x)}</li>`).join('')}</ul></div><div><h3>${L(J('含まれないもの', 'Not included'))}</h3><ul>${t.excludes.map((x) => `<li>${L(x)}</li>`).join('')}</ul></div></div></section>
      <section class="doc-s"><h2>${L(J('4. 取消料', '4. Cancellation fees'))}</h2><table class="dt"><tbody>${CANCEL.map((c) => `<tr><th>${L(c.when)}</th><td>${L(c.fee)}</td></tr>`).join('')}</tbody></table></section>
      <section class="doc-s"><h2>${L(J('5. 契約条項', '5. Terms'))}</h2><ol class="arts">${ARTICLES.map(([h, x]) => `<li><b>${L(h)}</b>${L(x)}</li>`).join('')}</ol></section>
      <section class="doc-s sign" data-sign>${signBlock(b)}</section>
      <footer class="doc-f">${L(J('Spirit Egypt Tours　【所在地・旅行業登録番号は「特定商取引法に基づく表記」をご覧ください】', 'Spirit Egypt Tours. See the legal notice for our address and registration.'))}</footer>
    </article>
  </div></section>`
  $('[data-print]').addEventListener('click', () => { document.documentElement.classList.add('printing'); print(); setTimeout(() => document.documentElement.classList.remove('printing'), 500) })
  wireSign(b, sample)
}
function signBlock(b: Booking) {
  if (b.signed) return `<h2>${L(J('6. ご署名', '6. Signature'))}</h2><p class="signed">${L(J('上記の内容に同意しました。', 'I agree to the above.'))}<br><b>${esc(b.signer ?? '')}</b><small>${new Date(b.signed).toLocaleString(lang === 'ja' ? 'ja-JP' : 'en-GB')}</small></p>`
  return `<h2>${L(J('6. ご署名', '6. Signature'))}</h2><form class="sign-f noprint" data-signf><label><span>${L(J('代表者のお名前（署名）', 'Lead traveller’s name (signature)'))}</span><input name="signer" required value=""></label><label class="agree"><input type="checkbox" name="ok" required><span>${L(J('旅行契約書・最終日程表・取消料の内容を確認し、同意します', 'I have read and agree to the contract, schedule and cancellation fees'))}</span></label><button class="btn btn-gold" type="submit"><span>${L(J('同意して署名する', 'Agree and sign'))}</span></button></form><p class="sign-line printonly">${L(J('署名', 'Signature'))}　＿＿＿＿＿＿＿＿＿＿＿＿　${L(J('日付', 'Date'))}　＿＿＿＿＿＿</p>`
}
function wireSign(b: Booking, sample: boolean) {
  const f = $<HTMLFormElement>('[data-signf]'); if (!f) return
  f.addEventListener('submit', (e) => {
    e.preventDefault()
    const fd = new FormData(f), name = String(fd.get('signer') || '').trim()
    if (!name || !fd.get('ok')) { f.classList.add('shake'); setTimeout(() => f.classList.remove('shake'), 500); return }
    b.signed = new Date().toISOString(); b.signer = name
    if (!sample) saveOne(b)
    $('[data-sign]').innerHTML = signBlock(b)
  })
}

/* ---------- company pages ---------- */
function contactPage() {
  view().innerHTML = hero({ label: J('お問い合わせ', 'Contact'), title: J('旅の相談は、日本語で。', 'Talk to us in Japanese.'), lead: J('ご質問だけでもお気軽に。2営業日以内にお返事します。', 'Questions are welcome; we reply within two business days.'), im: 'nilesun', crumbs: [['', J('お問い合わせ', 'Contact')]] }) + `
  <section class="sec"><div class="wrap contact-grid sub">
    <div class="info rv"><dl class="facts">
      <div><dt>${L(J('メール', 'Email'))}</dt><dd>info@【要記入】</dd></div>
      <div><dt>LINE</dt><dd>@【要記入】</dd></div>
      <div><dt>${L(J('電話（日本語）', 'Phone (Japanese)'))}</dt><dd>【要記入】</dd></div>
      <div><dt>${L(J('受付時間', 'Hours'))}</dt><dd>${L(J('日本時間 10:00〜19:00（土日祝休み）', '10:00–19:00 Japan time, weekdays'))}</dd></div>
      <div><dt>${L(J('ご旅行中', 'During your trip'))}</dt><dd>${L(J('24時間、日本語で対応します', '24 hours, in Japanese'))}</dd></div>
    </dl><a class="more" href="faq.html">${L(J('よくある質問を見る', 'See the FAQ'))} ${ar}</a></div>
    <form class="glass form rv" data-contact novalidate>
      <label><span>${L(J('お名前', 'Name'))} *</span><input name="name" required></label>
      <label><span>${L(J('メールアドレス', 'Email'))} *</span><input type="email" name="email" required></label>
      <label class="full"><span>${L(J('件名', 'Subject'))}</span><select name="sub"><option>${L(J('ツアーについて', 'About a tour'))}</option><option>${L(J('お見積もり', 'A quote'))}</option><option>${L(J('ご予約の変更', 'Changing a booking'))}</option><option>${L(J('その他', 'Other'))}</option></select></label>
      <label class="full"><span>${L(J('お問い合わせ内容', 'Message'))} *</span><textarea name="msg" rows="5" required></textarea></label>
      <button class="btn btn-gold full" type="submit"><span>${L(J('送信する', 'Send'))}</span>${ar}</button>
      <p class="form-ok full" data-ok hidden>${L(J('ありがとうございます。（デザインコンセプトのため送信はされません）', 'Thank you. (Design concept: nothing is sent.)'))}</p>
    </form></div></section>`
  const f = $<HTMLFormElement>('[data-contact]')
  f.addEventListener('submit', (e) => { e.preventDefault(); if (!f.checkValidity()) { f.reportValidity(); return } $('[data-ok]').hidden = false; f.reset() })
}

function aboutPage() {
  const vals: [Tx, Tx][] = [
    [J('同じガイドが、最後まで', 'One guide, start to finish'), J('空港での出迎えから最終日の見送りまで、同じ日本語ガイドが担当します。', 'The same Japanese-speaking guide from arrival to departure.')],
    [J('書面で、はっきりと', 'Everything in writing'), J('時間・場所・移動手段まで記した最終日程表と、日本語の契約書をお渡しします。', 'A final schedule with times, places and transport, and a contract in Japanese.')],
    [J('許可も、私たちが', 'We handle the permits'), J('特別公開の墓や撮影の許可は、現地の私たちが申請します。', 'We apply locally for special tombs and filming permits.')],
  ]
  view().innerHTML = hero({ label: J('私たちについて', 'About us'), title: J('エジプトと日本を、言葉でつなぐ。', 'Connecting Egypt and Japan, in words.'), lead: J('Spirit Egypt Toursは、日本からの旅行者だけをご案内するエジプトの旅行会社です。', 'Spirit Egypt Tours is an Egyptian travel company that guides travellers from Japan only.'), im: 'relief', crumbs: [['', J('私たちについて', 'About us')]] }) + `
  <section class="sec"><div class="wrap narrow prose rv"><p>${L(J('エジプトの遺跡は、説明があってはじめて語りはじめます。私たちは、日本語で学んだエジプト人ガイドとともに、その物語をお客様の言葉でお届けしたいと考えています。', 'Egypt’s monuments start to speak only when someone explains them. With Egyptian guides who studied Japanese, we want to tell their stories in your language.'))}</p>
  <p>${L(J('はじめての方も、何度目かの方も。ご希望に合わせて一つひとつ旅をつくり、出発前には必ず書面でお約束します。', 'First visit or fifth, we build each trip around you and always put our promises in writing before you leave.'))}</p></div></section>
  <section class="sec alt"><div class="wrap">${head(J('大切にしていること', 'What we value'), J('私たちの約束', 'Our promises'))}<div class="why-grid three">${vals.map(([h, p]) => `<article class="glass why-card rv"><h3>${L(h)}</h3><p>${L(p)}</p></article>`).join('')}</div></div></section>
  <section class="sec"><div class="wrap narrow">${head(J('会社概要', 'Company'), J('会社概要', 'Company details'))}<table class="tbl big rv"><tbody>
    <tr><th>${L(J('社名', 'Name'))}</th><td>Spirit Egypt Tours【正式社名を記入】</td></tr><tr><th>${L(J('所在地', 'Address'))}</th><td>【要記入】</td></tr><tr><th>${L(J('代表者', 'Representative'))}</th><td>【要記入】</td></tr>
    <tr><th>${L(J('設立', 'Founded'))}</th><td>【要記入】</td></tr><tr><th>${L(J('事業内容', 'Business'))}</th><td>${L(J('エジプト国内旅行の企画・手配（日本語対応）', 'Planning and arranging travel in Egypt, in Japanese'))}</td></tr><tr><th>${L(J('登録', 'Licences'))}</th><td>${L(J('エジプト観光省 旅行会社ライセンス【番号を記入】', 'Egyptian Ministry of Tourism agency licence [number]'))}</td></tr>
  </tbody></table></div></section>`
}

function docPage(label: Tx, title: Tx, sections: [Tx, Tx][], note?: Tx) {
  view().innerHTML = hero({ label, title, crumbs: [['', title]] }) + `<section class="sec"><div class="wrap narrow legal">${sections.map(([h, x]) => `<article class="rv"><h2>${L(h)}</h2><p>${L(x)}</p></article>`).join('')}${note ? `<p class="note rv">${L(note)}</p>` : ''}</div></section>`
}
function privacyPage() {
  docPage(J('プライバシー', 'Privacy'), J('プライバシーポリシー', 'Privacy policy'), [
    [J('1. 取得する情報', '1. What we collect'), J('お名前、パスポートのローマ字表記、連絡先、旅行日程、食事の配慮など、旅行の手配に必要な情報を取得します。', 'Your name, passport name, contact details, travel dates, dietary needs and other details needed to arrange your trip.')],
    [J('2. 利用目的', '2. Why we use it'), J('旅行の手配（ホテル・交通・入場券・許可申請）、ご連絡、緊急時の対応のために利用します。', 'To arrange hotels, transport, tickets and permits, to contact you, and to help in emergencies.')],
    [J('3. 第三者への提供', '3. Sharing'), J('手配に必要な範囲で、ホテル・航空会社・遺跡管理当局などに提供します。それ以外の目的で第三者に提供することはありません。', 'Only as needed for your trip, with hotels, airlines and site authorities. We never share it for other purposes.')],
    [J('4. 国外への移転', '4. Transfers abroad'), J('お客様の情報は、エジプトの当社および手配先で管理されます。', 'Your details are handled by us and our suppliers in Egypt.')],
    [J('5. 保管と削除', '5. Storage and deletion'), J('ご旅行終了から3年間保管し、その後削除します。ご請求があれば、開示・訂正・削除に応じます。', 'Kept for three years after your trip, then deleted. On request we disclose, correct or delete it.')],
    [J('6. お問い合わせ窓口', '6. Contact'), J('個人情報に関するお問い合わせは、お問い合わせページからご連絡ください。', 'Contact us through the contact page about your personal data.')],
  ], J('※本ポリシーはデザイン用のサンプルです。公開前に専門家の確認を受けてください。', 'Note: this policy is a design sample; have it reviewed before launch.'))
}
function legalPage() {
  const rows: [Tx, Tx][] = [
    [J('販売事業者', 'Seller'), J('【正式社名を記入】', '[Company name]')], [J('運営責任者', 'Responsible person'), J('【要記入】', '[Name]')],
    [J('所在地', 'Address'), J('【要記入】', '[Address]')], [J('電話番号', 'Phone'), J('【要記入】（受付：日本時間10:00〜19:00）', '[Number] (10:00–19:00 JST)')],
    [J('メールアドレス', 'Email'), J('【要記入】', '[Email]')], [J('旅行業登録', 'Travel licence'), J('【エジプト観光省ライセンス番号／日本の旅行業登録の有無を記入】', '[Egyptian licence / Japanese registration]')],
    [J('販売価格', 'Prices'), J('各ツアーページおよびお見積もりに記載', 'Shown on each tour page and in your quote')], [J('商品代金以外の必要料金', 'Other charges'), J('国際線航空券、ビザ代、チップ、海外旅行保険、振込手数料', 'International flights, visa, tips, insurance and bank fees')],
    [J('支払方法', 'Payment'), J('銀行振込、クレジットカード', 'Bank transfer, credit card')], [J('支払時期', 'When to pay'), J('ご契約時に30%、出発30日前までに残金', '30% at contract, balance 30 days before departure')],
    [J('サービスの提供時期', 'Delivery'), J('契約書・最終日程表に記載の旅行期間', 'On the dates in your contract')], [J('キャンセル', 'Cancellation'), J('キャンセルポリシーに基づく取消料を申し受けます', 'Fees as set out in the cancellation policy')],
  ]
  view().innerHTML = hero({ label: J('法定表記', 'Legal'), title: J('特定商取引法に基づく表記', 'Legal notice'), crumbs: [['', J('特定商取引法に基づく表記', 'Legal notice')]] }) + `
  <section class="sec"><div class="wrap narrow"><table class="tbl big rv"><tbody>${rows.map(([k, v]) => `<tr><th>${L(k)}</th><td>${L(v)}</td></tr>`).join('')}</tbody></table>
  <p class="note rv">${L(J('※【 】内は公開前にご記入ください。日本の居住者向けに販売する場合、日本の旅行業法上の登録や表示が必要になることがあります。専門家にご確認ください。', 'Fill in the bracketed items before launch. Selling to residents of Japan may require registration or notices under Japanese travel law; please check with a specialist.'))}</p></div></section>`
}

/* ---------- router ---------- */
const PAGES: Record<string, [() => void, Tx | (() => Tx)]> = {
  tours: [toursPage, J('ツアー一覧', 'Tours')],
  tour: [tourPage, () => (tour(qs('id') || '') ?? TOURS[0]).name],
  places: [placesPage, J('名所', 'Places')],
  place: [placePage, () => (place(qs('id') || '') ?? PLACES[0]).name],
  planner: [plannerPage, J('オーダーメイド・費用シミュレーター', 'Tailor-made planner')],
  options: [optionsPage, J('オプション', 'Options')],
  cancel: [cancelPage, J('キャンセルポリシー', 'Cancellation policy')],
  faq: [faqPage, J('よくある質問', 'FAQ')],
  blog: [blogPage, J('ジャーナル', 'Journal')],
  post: [postPage, () => (POSTS.find((x) => x.id === qs('id')) ?? POSTS[0]).title],
  apply: [applyPage, J('お申し込み', 'Booking')],
  contract: [contractPage, J('契約書・最終日程表', 'Contract & final schedule')],
  contact: [contactPage, J('お問い合わせ', 'Contact')],
  about: [aboutPage, J('私たちについて', 'About us')],
  privacy: [privacyPage, J('プライバシーポリシー', 'Privacy policy')],
  legal: [legalPage, J('特定商取引法に基づく表記', 'Legal notice')],
}
const [render, title] = PAGES[document.body.dataset.page || 'tours'] ?? PAGES.tours
page(render, (l) => { const t = typeof title === 'function' ? title() : title; return t[l] })
