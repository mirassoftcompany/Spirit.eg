// Japanese is the source language; English is the second.
// Japanese copy is a first draft for the client's native review.
export type Lang = 'ja' | 'en'

const ja: Record<string, string> = {
  'nav.tours': 'ツアー', 'nav.places': '名所', 'nav.nile': 'ナイルの旅', 'nav.journal': 'ジャーナル', 'nav.cta': '申し込む', 'nav.planner': 'オーダーメイド', 'nav.faq': 'Q&A',
  'rev.label': 'お客様の声', 'rev.title': '旅を終えた方から。', 'rev.note': '※掲載中の声はデザイン用のサンプルです。公開時に実際のお客様の声に差し替えます。',
  'news.label': '最新情報', 'news.title': 'ジャーナル', 'news.all': 'すべての記事', 'cta.apply': 'お申し込みフォームへ',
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

  'map.label': '名所', 'map.title': '<span class="nw">エジプトを、</span><span class="nw">空から旅する。</span>',
  'map.ovk': '全体図', 'map.ovt': 'ナイルに沿って、七千年の旅', 'map.ovb': 'カイロから南のアブシンベル、紅海、そして西の砂漠まで。日本語ガイドが全行程をご案内します。', 'map.more': '名所の詳細を見る', 'map.hint': 'スクロールで次の名所へ',
  'map.lead': 'スクロールすると、カメラが名所から名所へ飛んでいきます。',

  'giza.label': '第一章　ギザ',
  'giza.title': '<span class="nw">四千五百年、</span><span class="nw">砂の上の沈黙。</span>',
  'giza.body': '朝いちばん、人の少ない時間に台地へ。クフ王のピラミッドとスフィンクスを、日本語ガイドの解説とともに歩きます。',
  'giza.f1n': '紀元前2560年頃', 'giza.f1': 'クフ王のピラミッド完成',
  'giza.f2n': '146m', 'giza.f2': '建造当時の高さ',
  'giza.f3n': '約230万個', 'giza.f3': '積み上げられた石材',
  'giza.c2t': '建造当時の高さ', 'giza.c2b': 'クフ王の大ピラミッドは、およそ3800年ものあいだ、世界でいちばん高い建造物でした。',
  'giza.c3u': '万個', 'giza.c3t': '積み上げられた石材', 'giza.c3b': 'その足もとで、スフィンクスが東の空を見つめています。夕日が西に沈むころ、台地は金色に染まります。', 'giza.sphinx': 'スフィンクス',
  'giza.c4k': '日没後', 'giza.c4t': '<span class="nw">夜、ピラミッドは</span><span class="nw">光をまとう。</span>', 'giza.c4b': '音と光のショーと、満天の星。夜のギザも旅程に組み込めます。', 'giza.clock': '現地時間',

  'nile.label': '第二章　ナイルをさかのぼる',
  'nile.hero': '<span class="nw">母なるナイルを、</span><span class="nw">ゆっくりと。</span>', 'nile.heroB': 'ルクソールからアスワンまで、3泊4日のクルーズ。デッキから眺める夕暮れは、旅でいちばん静かな時間です。', 'nile.hint': 'マウスを動かすと、水面が揺れます',
  'nile.title': 'カイロから<br>アブシンベルへ。',
  'nile.lead': 'クラシック周遊8日間の行程例。川に沿って南へ進みます。',
  'nile.c.d': '1〜3日目', 'nile.c.t': 'カイロ・ギザ', 'nile.c.b': 'ピラミッド、スフィンクス、イスラム地区、カイロタワーの夜景。',
  'nile.l.d': '4〜5日目', 'nile.l.t': 'ルクソール', 'nile.l.b': 'カルナック神殿の大列柱室と王家の谷。',
  'nile.a.d': '6〜7日目', 'nile.a.t': 'アスワン', 'nile.a.b': 'フェルーカで川を渡り、ヌビアの村へ。',
  'nile.s.d': '8日目', 'nile.s.t': 'アブシンベル', 'nile.s.b': 'ラムセス2世の大神殿で、旅をしめくくります。',
  'nile.sample': '行程は一例です。日数と行き先は自由に変更できます。',

  'dest.label': 'もっと遠くへ', 'dest.discover': '詳しく見る',
  'dest.1k': '西方砂漠', 'dest.1t': '白砂漠', 'dest.1b': '白い石灰岩の奇岩が並ぶ砂漠で、星空の下に一泊します。',
  'dest.2k': 'ルクソール', 'dest.2t': '夜明けの気球', 'dest.2b': 'ナイル西岸の上空から、神殿と王家の谷を見下ろす日の出。',
  'dest.3k': 'ルクソール西岸', 'dest.3t': '王家の谷', 'dest.3b': '色鮮やかな壁画が残る王墓を、特別許可で少人数見学。',
  'dest.4k': 'ギザ', 'dest.4t': '大エジプト博物館', 'dest.4b': 'ラムセス2世の巨像が迎える、世界最大級の考古学博物館。ツタンカーメンの至宝も。',
  'dest.5k': 'ナイル川', 'dest.5t': '夕暮れのフェルーカ', 'dest.5b': '帆船で川をわたる、エジプトでいちばん静かな時間。',

  'tours.label': 'ツアー', 'tours.title': '旅のかたちを選ぶ',
  'tours.lead': '初めてのエジプトから、許可証が必要な特別な遺跡まで。すべて日本語ガイド付きです。',
  'tour.classic': 'クラシック周遊', 'tour.classic.d': '8〜10日間', 'tour.classic.t': 'カイロ、ルクソール、アスワン、アブシンベルをめぐる定番ルート。',
  'tour.three': '3日間ハイライト', 'tour.three.d': '3日間', 'tour.three.t': 'ギザ、カイロ旧市街、大エジプト博物館を凝縮して。',
  'tour.day': '日帰りツアー', 'tour.day.d': '1日', 'tour.day.t': '乗り継ぎや出張の合間に、ピラミッドとスフィンクスへ。',
  'tour.nile': 'ナイル川クルーズ', 'tour.nile.d': '4〜5日間', 'tour.nile.t': 'ルクソールとアスワンを結ぶ船旅。神殿に寄港しながら進みます。',
  'tour.private': '特別許可プライベート', 'tour.private.d': '要事前申請', 'tour.private.t': '一般公開されていない墓や遺跡を、許可を取得して少人数で。',
  'tour.free': 'オーダーメイド', 'tour.free.d': '日数自由', 'tour.free.t': '日数・行き先・ガイドの言語・人数を選ぶと、費用をお見積もりします。',
  'tour.price': '料金・日程を見る', 'tour.more': '詳しく見る',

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
  'foot.credit': '写真: Unsplash・Wikimedia Commons（仮素材）',
}

const en: Record<string, string> = {
  'nav.tours': 'Tours', 'nav.places': 'Places', 'nav.nile': 'The Nile', 'nav.journal': 'Journal', 'nav.cta': 'Book now', 'nav.planner': 'Tailor-made', 'nav.faq': 'Q&A',
  'rev.label': 'Guest voices', 'rev.title': 'From travellers who went.', 'rev.note': 'These quotes are design samples and will be replaced with real guest reviews at launch.',
  'news.label': 'Latest', 'news.title': 'Journal', 'news.all': 'All articles', 'cta.apply': 'Go to the booking form',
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

  'map.label': 'Places', 'map.title': 'Fly across Egypt.',
  'map.ovk': 'Overview', 'map.ovt': 'Seven thousand years along the Nile', 'map.ovb': 'From Cairo south to Abu Simbel, out to the Red Sea and the Western Desert, with a Japanese-speaking guide all the way.', 'map.more': 'About this place', 'map.hint': 'Scroll to the next place',
  'map.lead': 'Scroll, and the camera flies from one place to the next.',

  'giza.label': 'Chapter one · Giza',
  'giza.title': '4,500 years of silence on the sand.',
  'giza.body': 'Reach the plateau early, before the crowds. Walk the Great Pyramid and the Sphinx with a guide who explains it in Japanese.',
  'giza.f1n': 'c. 2560 BC', 'giza.f1': 'Great Pyramid completed',
  'giza.f2n': '146 m', 'giza.f2': 'original height',
  'giza.f3n': '2.3 million', 'giza.f3': 'stone blocks',
  'giza.c2t': 'Original height', 'giza.c2b': 'The Great Pyramid of Khufu was the tallest structure on Earth for about 3,800 years.',
  'giza.c3u': 'M', 'giza.c3t': 'stone blocks', 'giza.c3b': 'At its feet the Sphinx watches the eastern sky. As the sun sets in the west, the plateau turns to gold.', 'giza.sphinx': 'The Sphinx',
  'giza.c4k': 'After sunset', 'giza.c4t': 'At night, the pyramids wear light.', 'giza.c4b': 'A sound and light show under a sky full of stars. Night at Giza can be part of your trip.', 'giza.clock': 'Local time',

  'nile.label': 'Chapter two · Up the Nile',
  'nile.hero': 'The mother river, slowly.', 'nile.heroB': 'A four-day cruise from Luxor to Aswan. Dusk from the deck is the quietest hour of the trip.', 'nile.hint': 'Move your pointer to stir the water',
  'nile.title': 'From Cairo<br>to Abu Simbel.',
  'nile.lead': 'A sample of the eight-day classic route, heading south along the river.',
  'nile.c.d': 'Days 1–3', 'nile.c.t': 'Cairo & Giza', 'nile.c.b': 'The pyramids, the Sphinx, Islamic Cairo and the tower at night.',
  'nile.l.d': 'Days 4–5', 'nile.l.t': 'Luxor', 'nile.l.b': 'Karnak’s great hypostyle hall and the Valley of the Kings.',
  'nile.a.d': 'Days 6–7', 'nile.a.t': 'Aswan', 'nile.a.b': 'Cross the river by felucca to a Nubian village.',
  'nile.s.d': 'Day 8', 'nile.s.t': 'Abu Simbel', 'nile.s.b': 'End the journey at the great temple of Ramesses II.',
  'nile.sample': 'A sample route. Days and places can change freely.',

  'dest.label': 'Further out', 'dest.discover': 'Discover',
  'dest.1k': 'Western Desert', 'dest.1t': 'White Desert', 'dest.1b': 'Chalk towers on pale sand, and a night under the stars.',
  'dest.2k': 'Luxor', 'dest.2t': 'Balloons at dawn', 'dest.2b': 'Sunrise over the temples and the Valley of the Kings, seen from the air above the West Bank.',
  'dest.3k': 'Luxor West Bank', 'dest.3t': 'Valley of the Kings', 'dest.3b': 'Royal tombs with vivid paintings, opened for small groups by permit.',
  'dest.4k': 'Giza', 'dest.4t': 'Grand Egyptian Museum', 'dest.4b': 'Ramesses II greets you in one of the largest archaeology museums in the world, home to Tutankhamun’s treasures.',
  'dest.5k': 'The Nile', 'dest.5t': 'Feluccas at dusk', 'dest.5b': 'Crossing the river under sail, the quietest hour in Egypt.',

  'tours.label': 'Tours', 'tours.title': 'Choose how you travel',
  'tours.lead': 'From a first visit to sites that need special permits. Every tour comes with a Japanese-speaking guide.',
  'tour.classic': 'Classic Egypt', 'tour.classic.d': '8–10 days', 'tour.classic.t': 'Cairo, Luxor, Aswan and Abu Simbel in one route.',
  'tour.three': 'Three-day highlights', 'tour.three.d': '3 days', 'tour.three.t': 'Giza, Old Cairo and the Grand Egyptian Museum.',
  'tour.day': 'Day tour', 'tour.day.d': '1 day', 'tour.day.t': 'The pyramids and the Sphinx between flights or meetings.',
  'tour.nile': 'Nile cruise', 'tour.nile.d': '4–5 days', 'tour.nile.t': 'Sail between Luxor and Aswan, docking at the temples.',
  'tour.private': 'Private permit tours', 'tour.private.d': 'Permit required', 'tour.private.t': 'Tombs and sites closed to the public, opened for small groups.',
  'tour.free': 'Tailor-made', 'tour.free.d': 'Any length', 'tour.free.t': 'Pick days, places, guide language and group size for a price.',
  'tour.price': 'Prices and dates', 'tour.more': 'View tour',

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
  'foot.credit': 'Photos: Unsplash, Wikimedia Commons (stand-ins)',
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
