// Japanese is the source language; English is the second.
// Japanese copy is a first draft for the client's native review.
export type Lang = 'ja' | 'en'

const ja: Record<string, string> = {
  'nav.tours': 'ツアー', 'nav.places': '名所', 'nav.nile': 'ナイルの旅', 'nav.journal': 'ジャーナル', 'nav.cta': '無料相談',
  'nav.menu': 'メニュー',

  'hero.kicker': 'エジプト専門・日本語ガイド同行',
  'hero.title': '<span class="nw">悠久の国へ、</span><span class="nw">日本語で旅する。</span>',
  'hero.primary': 'ツアーを探す', 'hero.secondary': '旅の相談をする',
  'hero.s1n': '100%', 'hero.s1': '日本語ガイド同行',
  'hero.s2n': '6', 'hero.s2': 'ツアーの種類',
  'hero.s3n': '9', 'hero.s3': '主要エリア',
  'hero.s4n': '24h', 'hero.s4': '現地サポート',
  'hero.scroll': 'スクロール',

  'intro.label': 'Spirit Egypt Tours',
  'intro.title': 'ピラミッドからナイル、アブシンベルまで。<br>許可証・ホテル・移動・入場券を、すべて日本語で手配します。',

  'map.label': '名所', 'map.title': 'エジプトの九つの扉',
  'map.lead': '地図の地名にふれると、その土地の表情が見えます。',

  'giza.label': '第一章　ギザ',
  'giza.title': '<span class="nw">四千五百年、</span><span class="nw">砂の上の沈黙。</span>',
  'giza.body': '朝いちばん、人の少ない時間に台地へ。クフ王のピラミッドとスフィンクスを、日本語ガイドの解説とともに歩きます。',
  'giza.f1n': '紀元前2560年頃', 'giza.f1': 'クフ王のピラミッド完成',
  'giza.f2n': '146m', 'giza.f2': '建造当時の高さ',
  'giza.f3n': '約230万個', 'giza.f3': '積み上げられた石材',

  'nile.label': '第二章　ナイルをさかのぼる',
  'nile.title': 'カイロから<br>アブシンベルへ。',
  'nile.lead': 'クラシック周遊8日間の行程例。川に沿って南へ進みます。',
  'nile.c.d': '1〜3日目', 'nile.c.t': 'カイロ・ギザ', 'nile.c.b': 'ピラミッド、スフィンクス、イスラム地区、カイロタワーの夜景。',
  'nile.l.d': '4〜5日目', 'nile.l.t': 'ルクソール', 'nile.l.b': 'カルナック神殿の大列柱室と王家の谷。',
  'nile.a.d': '6〜7日目', 'nile.a.t': 'アスワン', 'nile.a.b': 'フェルーカで川を渡り、ヌビアの村へ。',
  'nile.s.d': '8日目', 'nile.s.t': 'アブシンベル', 'nile.s.b': 'ラムセス2世の大神殿で、旅をしめくくります。',
  'nile.sample': '行程は一例です。日数と行き先は自由に変更できます。',

  'dest.label': 'もっと遠くへ', 'dest.discover': '詳しく見る',
  'dest.1k': '西方砂漠', 'dest.1t': '白砂漠', 'dest.1b': '白い石灰岩の奇岩が並ぶ砂漠で、星空の下に一泊します。',
  'dest.2k': '紅海', 'dest.2t': '紅海の珊瑚礁', 'dest.2b': '世界有数の透明度を誇る海で、シュノーケリングとダイビングを。',
  'dest.3k': 'ルクソール西岸', 'dest.3t': '王家の谷', 'dest.3b': '色鮮やかな壁画が残る王墓を、特別許可で少人数見学。',
  'dest.4k': 'カイロ', 'dest.4t': 'ムハンマド・アリ・モスク', 'dest.4b': 'シタデルの丘に立つモスク。夜のライトアップも見どころです。',
  'dest.5k': 'ナイル川', 'dest.5t': '夕暮れのフェルーカ', 'dest.5b': '帆船で川をわたる、エジプトでいちばん静かな時間。',

  'tours.label': 'ツアー', 'tours.title': '旅のかたちを選ぶ',
  'tours.lead': '初めてのエジプトから、許可証が必要な特別な遺跡まで。すべて日本語ガイド付きです。',
  'tour.classic': 'クラシック周遊', 'tour.classic.d': '8〜10日間', 'tour.classic.t': 'カイロ、ルクソール、アスワン、アブシンベルをめぐる定番ルート。',
  'tour.three': '3日間ハイライト', 'tour.three.d': '3日間', 'tour.three.t': 'ギザ、カイロ旧市街、大エジプト博物館を凝縮して。',
  'tour.day': '日帰りツアー', 'tour.day.d': '1日', 'tour.day.t': '乗り継ぎや出張の合間に、ピラミッドとスフィンクスへ。',
  'tour.nile': 'ナイル川クルーズ', 'tour.nile.d': '4〜5日間', 'tour.nile.t': 'ルクソールとアスワンを結ぶ船旅。神殿に寄港しながら進みます。',
  'tour.private': '特別許可プライベート', 'tour.private.d': '要事前申請', 'tour.private.t': '一般公開されていない墓や遺跡を、許可を取得して少人数で。',
  'tour.free': 'オーダーメイド', 'tour.free.d': '日数自由', 'tour.free.t': '日数・行き先・ガイドの言語・人数を選ぶと、費用をお見積もりします。',
  'tour.price': '料金はお問い合わせください', 'tour.more': '詳しく見る',

  'why.label': '選ばれる理由', 'why.title': '日本からの旅に、<br>必要なことをすべて。',
  'why.1t': '日本語ガイドが全行程に同行', 'why.1': '空港の出迎えから最終日の見送りまで、同じガイドが担当します。',
  'why.2t': '許可証の申請を代行', 'why.2': '撮影や特別公開の遺跡に必要な許可を、出発前に取得します。',
  'why.3t': '最終日程表と契約書', 'why.3': '時間・場所・移動手段まで記載した日程表と、書面の契約書をお渡しします。',
  'why.4t': '現地24時間サポート', 'why.4': '滞在中はいつでも日本語で連絡できます。',
  'flow.label': 'ご予約の流れ',
  'flow.1t': 'ご相談', 'flow.1': '希望の日程と人数を送信',
  'flow.2t': 'ご提案', 'flow.2': '旅程とお見積もりをお送りします',
  'flow.3t': 'ご契約', 'flow.3': '契約書と最終日程表を発行',
  'flow.4t': 'ご出発', 'flow.4': 'カイロ空港でガイドがお出迎え',

  'cta.label': 'お問い合わせ', 'cta.title': 'エジプトの旅、<br>まずは相談から。',
  'cta.body': '日程が決まっていなくても大丈夫です。行きたい場所と人数を教えてください。2営業日以内に日本語でご返信します。',
  'form.name': 'お名前', 'form.email': 'メールアドレス', 'form.date': '出発予定', 'form.people': '人数',
  'form.tour': 'ご希望のツアー', 'form.msg': 'ご要望', 'form.send': '相談内容を送る',
  'form.ok': 'ありがとうございます。（デザインコンセプトのため送信はされません）',
  'form.opt0': '未定', 'form.people.ph': '2名', 'form.date.ph': '例：2027年3月',

  'foot.tagline': 'エジプト専門の日本語ツアー',
  'foot.company': '会社情報', 'foot.privacy': 'プライバシーポリシー', 'foot.legal': '特定商取引法に基づく表記',
  'foot.cancel': 'キャンセルポリシー', 'foot.faq': 'よくある質問',
  'foot.credit': '写真: Unsplash（仮素材）',
}

const en: Record<string, string> = {
  'nav.tours': 'Tours', 'nav.places': 'Places', 'nav.nile': 'The Nile', 'nav.journal': 'Journal', 'nav.cta': 'Plan a trip',
  'nav.menu': 'Menu',

  'hero.kicker': 'Egypt, guided in Japanese',
  'hero.title': 'Ancient Egypt, <span class="nw">in your own language.</span>',
  'hero.primary': 'Find a tour', 'hero.secondary': 'Plan my trip',
  'hero.s1n': '100%', 'hero.s1': 'Japanese-speaking guides',
  'hero.s2n': '6', 'hero.s2': 'tour styles',
  'hero.s3n': '9', 'hero.s3': 'regions',
  'hero.s4n': '24h', 'hero.s4': 'support in Egypt',
  'hero.scroll': 'Scroll',

  'intro.label': 'Spirit Egypt Tours',
  'intro.title': 'From the pyramids to the Nile and Abu Simbel.<br>Permits, hotels, transfers and tickets, all arranged in Japanese.',

  'map.label': 'Places', 'map.title': 'Nine doors into Egypt',
  'map.lead': 'Touch a place on the map to see it.',

  'giza.label': 'Chapter one · Giza',
  'giza.title': '4,500 years of silence on the sand.',
  'giza.body': 'Reach the plateau early, before the crowds. Walk the Great Pyramid and the Sphinx with a guide who explains it in Japanese.',
  'giza.f1n': 'c. 2560 BC', 'giza.f1': 'Great Pyramid completed',
  'giza.f2n': '146 m', 'giza.f2': 'original height',
  'giza.f3n': '2.3 million', 'giza.f3': 'stone blocks',

  'nile.label': 'Chapter two · Up the Nile',
  'nile.title': 'From Cairo<br>to Abu Simbel.',
  'nile.lead': 'A sample of the eight-day classic route, heading south along the river.',
  'nile.c.d': 'Days 1–3', 'nile.c.t': 'Cairo & Giza', 'nile.c.b': 'The pyramids, the Sphinx, Islamic Cairo and the tower at night.',
  'nile.l.d': 'Days 4–5', 'nile.l.t': 'Luxor', 'nile.l.b': 'Karnak’s great hypostyle hall and the Valley of the Kings.',
  'nile.a.d': 'Days 6–7', 'nile.a.t': 'Aswan', 'nile.a.b': 'Cross the river by felucca to a Nubian village.',
  'nile.s.d': 'Day 8', 'nile.s.t': 'Abu Simbel', 'nile.s.b': 'End the journey at the great temple of Ramesses II.',
  'nile.sample': 'A sample route. Days and places can change freely.',

  'dest.label': 'Further out', 'dest.discover': 'Discover',
  'dest.1k': 'Western Desert', 'dest.1t': 'White Desert', 'dest.1b': 'Chalk towers on pale sand, and a night under the stars.',
  'dest.2k': 'Red Sea', 'dest.2t': 'Red Sea reefs', 'dest.2b': 'Some of the clearest water on earth, for snorkelling and diving.',
  'dest.3k': 'Luxor West Bank', 'dest.3t': 'Valley of the Kings', 'dest.3b': 'Royal tombs with vivid paintings, opened for small groups by permit.',
  'dest.4k': 'Cairo', 'dest.4t': 'Muhammad Ali Mosque', 'dest.4b': 'The mosque on the Citadel hill, lit up at night.',
  'dest.5k': 'The Nile', 'dest.5t': 'Feluccas at dusk', 'dest.5b': 'Crossing the river under sail, the quietest hour in Egypt.',

  'tours.label': 'Tours', 'tours.title': 'Choose how you travel',
  'tours.lead': 'From a first visit to sites that need special permits. Every tour comes with a Japanese-speaking guide.',
  'tour.classic': 'Classic Egypt', 'tour.classic.d': '8–10 days', 'tour.classic.t': 'Cairo, Luxor, Aswan and Abu Simbel in one route.',
  'tour.three': 'Three-day highlights', 'tour.three.d': '3 days', 'tour.three.t': 'Giza, Old Cairo and the Grand Egyptian Museum.',
  'tour.day': 'Day tour', 'tour.day.d': '1 day', 'tour.day.t': 'The pyramids and the Sphinx between flights or meetings.',
  'tour.nile': 'Nile cruise', 'tour.nile.d': '4–5 days', 'tour.nile.t': 'Sail between Luxor and Aswan, docking at the temples.',
  'tour.private': 'Private permit tours', 'tour.private.d': 'Permit required', 'tour.private.t': 'Tombs and sites closed to the public, opened for small groups.',
  'tour.free': 'Tailor-made', 'tour.free.d': 'Any length', 'tour.free.t': 'Pick days, places, guide language and group size for a price.',
  'tour.price': 'Price on request', 'tour.more': 'View tour',

  'why.label': 'Why Spirit Egypt', 'why.title': 'Everything a trip<br>from Japan needs.',
  'why.1t': 'One Japanese-speaking guide', 'why.1': 'The same guide from airport pickup to your last day.',
  'why.2t': 'Permits handled for you', 'why.2': 'We secure filming and special-access permits before you fly.',
  'why.3t': 'Final schedule and contract', 'why.3': 'A written itinerary with times, places and transport, plus a contract.',
  'why.4t': '24-hour support', 'why.4': 'Reach us in Japanese at any hour during your stay.',
  'flow.label': 'How booking works',
  'flow.1t': 'Ask', 'flow.1': 'Send your dates and group size',
  'flow.2t': 'Proposal', 'flow.2': 'We send a route and a quote',
  'flow.3t': 'Contract', 'flow.3': 'Contract and final schedule issued',
  'flow.4t': 'Depart', 'flow.4': 'Your guide meets you at Cairo airport',

  'cta.label': 'Contact', 'cta.title': 'Start with<br>a conversation.',
  'cta.body': 'No fixed dates yet? That is fine. Tell us where you want to go and how many of you are travelling. We reply in two business days.',
  'form.name': 'Name', 'form.email': 'Email', 'form.date': 'Travel month', 'form.people': 'Travellers',
  'form.tour': 'Tour', 'form.msg': 'Your request', 'form.send': 'Send my request',
  'form.ok': 'Thank you. (Design concept: nothing is sent.)',
  'form.opt0': 'Not sure yet', 'form.people.ph': '2', 'form.date.ph': 'e.g. March 2027',

  'foot.tagline': 'Japanese-language tours of Egypt',
  'foot.company': 'About us', 'foot.privacy': 'Privacy', 'foot.legal': 'Legal notice',
  'foot.cancel': 'Cancellation policy', 'foot.faq': 'FAQ',
  'foot.credit': 'Photos: Unsplash (stand-ins)',
}

export const dict: Record<Lang, Record<string, string>> = { ja, en }

export function applyLang(lang: Lang) {
  const d = dict[lang]
  document.documentElement.lang = lang
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const v = d[el.dataset.i18n!]
    if (v !== undefined) el.innerHTML = v
  })
  document.querySelectorAll<HTMLElement>('[data-i18n-ph]').forEach((el) => {
    const v = d[el.dataset.i18nPh!]
    if (v !== undefined) el.setAttribute('placeholder', v)
  })
  document.querySelectorAll<HTMLElement>('[data-i18n-aria]').forEach((el) => {
    const v = d[el.dataset.i18nAria!]
    if (v !== undefined) el.setAttribute('aria-label', v)
  })
  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang))
  })
  try { localStorage.setItem('lang', lang) } catch { /* private mode */ }
}
