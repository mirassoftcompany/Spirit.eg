// Site content, Japanese first with English. Draft copy for the client's native review:
// prices, permit lead times, policies and company details are samples to be confirmed.
export type Lang = 'ja' | 'en'
export type Tx = { ja: string; en: string }
const J = (ja: string, en: string): Tx => ({ ja, en })

/* ================= places ================= */
export interface PlaceInfo {
  id: string
  ll: [number, number]
  img?: string // undefined: photo still to come (see docs/image-prompts.md)
  credit?: string // photo credit where the licence asks for one
  name: Tx
  area: Tx
  lead: Tx
  history: Tx
  highlights: Tx[]
  best: Tx
  duration: Tx
  access: Tx
  permit: { need: boolean; note: Tx }
  fee: number // entrance per person, JPY (planner)
  days: number // suggested days (planner)
  far?: 'flight' | 'desert' | 'coast' // planner transport surcharge
}

export const PLACES: PlaceInfo[] = [
  {
    id: 'cairo', ll: [31.13, 29.98], img: 'sunpyr', fee: 6000, days: 2,
    name: J('ギザの三大ピラミッド', 'Pyramids of Giza'), area: J('カイロ・ギザ', 'Cairo & Giza'),
    lead: J('四千五百年前の王墓が、砂漠の端に並ぶ。', 'Royal tombs from 4,500 years ago, lined up on the edge of the desert.'),
    history: J('紀元前2560年頃、クフ王・カフラー王・メンカウラー王の三代にわたって築かれた王墓群です。クフ王のピラミッドは約3800年のあいだ世界一高い建造物でした。足もとのスフィンクスはカフラー王の時代に岩盤から彫り出されたと考えられています。',
      'Built over three reigns, Khufu, Khafre and Menkaure, around 2560 BC. The Great Pyramid stayed the tallest building on Earth for about 3,800 years. The Sphinx below was carved from the bedrock, most likely under Khafre.'),
    highlights: [J('クフ王の大ピラミッド（内部見学は別料金）', 'The Great Pyramid (inside visit extra)'), J('スフィンクスと河岸神殿', 'The Sphinx and the Valley Temple'), J('パノラマポイントからの三基の眺め', 'All three pyramids from the panorama point'), J('夜の音と光のショー', 'The evening sound and light show')],
    best: J('10月〜4月の朝8時（開門直後）', 'October to April, 8 a.m. right at opening'), duration: J('3〜4時間', '3–4 hours'),
    access: J('カイロ中心部から専用車で約40分', 'About 40 minutes by private car from central Cairo'),
    permit: { need: false, note: J('通常の入場券で見学できます。内部見学・撮影機材は別途チケットが必要です。', 'A normal ticket is enough. Going inside and camera gear need extra tickets.') },
  },
  {
    id: 'gem', ll: [31.12, 30.01], img: 'gem', fee: 6500, days: 1,
    name: J('大エジプト博物館', 'Grand Egyptian Museum'), area: J('ギザ', 'Giza'),
    lead: J('ツタンカーメンの至宝が、すべて一か所に。', 'All of Tutankhamun’s treasures, in one place.'),
    history: J('ピラミッドのすぐそばに建てられた、世界最大級の考古学博物館です。高さ11mのラムセス2世像が大階段の入口で迎え、ツタンカーメン王墓の副葬品がはじめて一堂に展示されています。',
      'One of the largest archaeology museums in the world, built next to the pyramids. An 11-metre Ramesses II greets you at the Grand Staircase, and Tutankhamun’s grave goods are shown together for the first time.'),
    highlights: [J('ラムセス2世の巨像と大階段', 'Ramesses II and the Grand Staircase'), J('ツタンカーメン・ギャラリー', 'The Tutankhamun galleries'), J('クフ王の太陽の船', 'Khufu’s solar boat'), J('ピラミッドを望むテラス', 'Terraces facing the pyramids')],
    best: J('通年。午後は比較的空いています', 'All year; afternoons are quieter'), duration: J('3時間〜半日', '3 hours to half a day'),
    access: J('ギザのピラミッドから車で約10分', 'About 10 minutes by car from the pyramids'),
    permit: { need: false, note: J('日時指定の入場券を事前に手配します。', 'We book timed tickets in advance.') },
  },
  {
    id: 'alex', ll: [29.92, 31.2], img: 'alex', fee: 3500, days: 1, credit: 'Photo: Sohilaali869, Wikimedia Commons (public domain)',
    name: J('アレクサンドリア', 'Alexandria'), area: J('地中海沿岸', 'Mediterranean coast'),
    lead: J('アレクサンドロス大王が築いた、地中海の港町。', 'The Mediterranean port founded by Alexander the Great.'),
    history: J('紀元前331年にアレクサンドロス大王が建設し、プトレマイオス朝の都として栄えました。古代の大図書館と大灯台で知られ、現在は新図書館アレクサンドリナが街の象徴です。',
      'Founded by Alexander the Great in 331 BC and capital of the Ptolemies. Famous for its ancient Library and Lighthouse; today the new Bibliotheca Alexandrina is its landmark.'),
    highlights: [J('新図書館ビブリオテカ・アレクサンドリナ', 'Bibliotheca Alexandrina'), J('カイトベイの要塞', 'Citadel of Qaitbay'), J('コム・エル・シュカファのカタコンベ', 'Catacombs of Kom el-Shoqafa'), J('海沿いのシーフード', 'Seafood on the corniche')],
    best: J('4月〜6月、9月〜11月', 'April–June and September–November'), duration: J('日帰り（終日）', 'A full day trip'),
    access: J('カイロから専用車で約3時間', 'About 3 hours by private car from Cairo'),
    permit: { need: false, note: J('許可は不要です。', 'No permit needed.') },
  },
  {
    id: 'siwa', ll: [25.52, 29.2], img: 'siwa', fee: 2000, days: 3, far: 'desert', credit: 'Photo: Michael Hermann, Wikimedia Commons, CC BY-SA 4.0',
    name: J('シーワ・オアシス', 'Siwa Oasis'), area: J('西方砂漠', 'Western Desert'),
    lead: J('塩湖とヤシの森に囲まれた、砂漠の村。', 'A desert village between salt lakes and palm groves.'),
    history: J('リビア国境に近いオアシスで、アレクサンドロス大王が神託を受けたアメン神殿が残ります。独自のベルベル文化と、泥レンガの旧市街シャリが見どころです。',
      'An oasis near the Libyan border, where Alexander the Great consulted the oracle of Amun. Its own Berber culture and the mud-brick old town of Shali are the highlights.'),
    highlights: [J('アメン神殿（神託の神殿）', 'Temple of the Oracle'), J('旧市街シャリの夕景', 'Sunset over old Shali'), J('塩湖での浮遊体験', 'Floating in the salt lakes'), J('砂丘での星空', 'Stars over the dunes')],
    best: J('10月〜3月', 'October–March'), duration: J('2泊3日以上', '3 days or more'),
    access: J('カイロから車で約9時間、またはアレクサンドリア経由', 'About 9 hours by car from Cairo, or via Alexandria'),
    permit: { need: true, note: J('西方砂漠の通行許可が必要です（申請代行・約10〜14日）。', 'A Western Desert travel permit is required (we apply; about 10–14 days).') },
  },
  {
    id: 'white', ll: [28.1, 27.3], img: 'white', fee: 2000, days: 2, far: 'desert',
    name: J('白砂漠', 'White Desert'), area: J('西方砂漠・ファラフラ', 'Western Desert, Farafra'),
    lead: J('白い石灰岩の奇岩と、満天の星。', 'Chalk towers and a sky full of stars.'),
    history: J('かつて海の底だった土地が風に削られ、キノコ岩やニワトリ岩と呼ばれる白い奇岩群になりました。国立公園に指定され、砂漠でのキャンプ泊が人気です。',
      'Former seabed carved by the wind into white chalk shapes nicknamed the Mushroom and the Chicken. It is a national park, best known for a night camping in the desert.'),
    highlights: [J('キノコ岩とニワトリ岩', 'The Mushroom and the Chicken'), J('黒砂漠とクリスタル・マウンテン', 'The Black Desert and Crystal Mountain'), J('砂漠キャンプと焚き火の夕食', 'Desert camp and a campfire dinner'), J('天の川', 'The Milky Way')],
    best: J('10月〜4月（新月前後がおすすめ）', 'October–April, around the new moon'), duration: J('1泊2日', '2 days, 1 night'),
    access: J('カイロから4WDで約5〜6時間（バハレイヤ経由）', 'About 5–6 hours by 4WD from Cairo via Bahariya'),
    permit: { need: true, note: J('国立公園と西方砂漠の通行許可が必要です（約10〜14日）。', 'National park and Western Desert permits are required (about 10–14 days).') },
  },
  {
    id: 'luxor', ll: [32.64, 25.69], img: 'balloons', fee: 3000, days: 2, far: 'flight',
    name: J('ルクソール', 'Luxor'), area: J('上エジプト', 'Upper Egypt'),
    lead: J('古代都市テーベ。夜明けの気球から神殿を見下ろす。', 'Ancient Thebes, seen from a balloon at dawn.'),
    history: J('中王国・新王国時代の都テーベの跡で、「世界最大の野外博物館」と呼ばれます。ナイル東岸に生者の神殿、西岸に死者の王墓が並びます。',
      'The site of Thebes, capital of the Middle and New Kingdoms, often called the world’s largest open-air museum. Temples of the living stand on the east bank, royal tombs on the west.'),
    highlights: [J('夜明けの熱気球（オプション）', 'Balloon at dawn (option)'), J('ルクソール神殿の夜間照明', 'Luxor Temple lit at night'), J('ハトシェプスト女王葬祭殿', 'Temple of Hatshepsut'), J('メムノンの巨像', 'Colossi of Memnon')],
    best: J('10月〜4月', 'October–April'), duration: J('2日間', '2 days'),
    access: J('カイロから国内線で約1時間', 'About 1 hour by domestic flight from Cairo'),
    permit: { need: false, note: J('一般見学は不要。特別公開の墓は事前申請が必要です。', 'Not for general visits; special-access tombs need a permit.') },
  },
  {
    id: 'karnak', ll: [32.66, 25.72], img: 'karnak', fee: 3500, days: 1, far: 'flight',
    name: J('カルナック神殿', 'Karnak Temple'), area: J('ルクソール東岸', 'Luxor, East Bank'),
    lead: J('134本の大列柱が立つ、アメン神の大神殿。', 'The great temple of Amun and its 134 columns.'),
    history: J('二千年以上にわたり歴代の王が増築を重ねた、古代エジプト最大の神殿複合体です。高さ21mの柱が林立する大列柱室は圧巻です。',
      'The largest temple complex of ancient Egypt, enlarged by pharaoh after pharaoh for over two thousand years. The Hypostyle Hall with its 21-metre columns is overwhelming.'),
    highlights: [J('大列柱室', 'The Great Hypostyle Hall'), J('ハトシェプスト女王のオベリスク', 'Hatshepsut’s obelisk'), J('スフィンクス参道', 'The Avenue of Sphinxes'), J('聖なる池', 'The Sacred Lake')],
    best: J('朝6時の開門直後', 'At opening, 6 a.m.'), duration: J('2〜3時間', '2–3 hours'),
    access: J('ルクソール市内から車で約10分', 'About 10 minutes by car in Luxor'),
    permit: { need: false, note: J('許可は不要です。', 'No permit needed.') },
  },
  {
    id: 'valley', ll: [32.6, 25.74], img: 'tomb', fee: 5000, days: 1, far: 'flight',
    name: J('王家の谷', 'Valley of the Kings'), area: J('ルクソール西岸', 'Luxor, West Bank'),
    lead: J('ツタンカーメンが眠った、新王国の王墓の谷。', 'The valley of New Kingdom tombs, where Tutankhamun lay.'),
    history: J('新王国時代の王たちが、盗掘を避けて岩山の谷に墓を掘りました。60を超える墓が見つかっており、色鮮やかな壁画が今も残ります。',
      'New Kingdom pharaohs cut their tombs into this desert valley to escape robbers. More than sixty tombs have been found, many still bright with paintings.'),
    highlights: [J('入場券で見学できる3基の王墓', 'Three royal tombs on the standard ticket'), J('ツタンカーメン王墓（別料金）', 'Tutankhamun’s tomb (extra)'), J('セティ1世王墓（特別料金）', 'Tomb of Seti I (special ticket)'), J('岩山の景観', 'The desert cliffs')],
    best: J('朝6時台（暑くなる前）', 'Before 7 a.m., ahead of the heat'), duration: J('2〜3時間', '2–3 hours'),
    access: J('ルクソール東岸から車で約30分', 'About 30 minutes by car from the east bank'),
    permit: { need: true, note: J('通常見学は不要。特別公開墓・撮影には事前申請が必要です（約4〜6週間）。', 'Not for normal visits; special tombs and filming need a permit (about 4–6 weeks).') },
  },
  {
    id: 'aswan', ll: [32.9, 24.09], img: 'philae', fee: 3000, days: 2, far: 'flight',
    name: J('アスワン・フィラエ神殿', 'Aswan & Philae'), area: J('上エジプト', 'Upper Egypt'),
    lead: J('水上に浮かぶイシス女神の神殿と、ヌビアの村。', 'Isis’s temple on the water, and Nubian villages.'),
    history: J('フィラエ神殿はダム建設で水没の危機にあり、ユネスコの救済で隣の島へ移築されました。アスワンは花崗岩の産地で、未完成のオベリスクも残ります。',
      'Philae was moved stone by stone to a neighbouring island in a UNESCO rescue when the dams threatened to drown it. Aswan’s granite built Egypt; the Unfinished Obelisk is still in its quarry.'),
    highlights: [J('ボートで渡るフィラエ神殿', 'Philae Temple by boat'), J('フェルーカでの夕暮れ', 'Sunset on a felucca'), J('ヌビア村の訪問', 'A Nubian village'), J('アスワン・ハイダム', 'The High Dam')],
    best: J('10月〜3月', 'October–March'), duration: J('1〜2日', '1–2 days'),
    access: J('カイロから国内線で約1時間20分、ルクソールから車で約3時間', '1 h 20 by air from Cairo; about 3 hours by car from Luxor'),
    permit: { need: false, note: J('許可は不要です。', 'No permit needed.') },
  },
  {
    id: 'abusimbel', ll: [31.62, 22.34], img: 'abusimbel2', fee: 7000, days: 1, far: 'flight',
    name: J('アブシンベル神殿', 'Abu Simbel'), area: J('ヌビア', 'Nubia'),
    lead: J('ラムセス2世の4体の巨像が、湖を見つめる。', 'Four colossi of Ramesses II, facing the lake.'),
    history: J('ラムセス2世が岩山を掘って造った大神殿です。アスワン・ハイダム建設で水没の危機にあり、1960年代に丸ごと切り分けて高台へ移されました。年2回、朝日が最奥の神像を照らします。',
      'Ramesses II cut this temple into the mountain. Threatened by the High Dam, it was sawn into blocks and moved uphill in the 1960s. Twice a year the rising sun reaches the statues in the sanctuary.'),
    highlights: [J('大神殿の4体の巨像', 'The four colossi of the Great Temple'), J('王妃ネフェルタリの小神殿', 'Nefertari’s small temple'), J('ナセル湖の朝', 'Morning on Lake Nasser'), J('太陽の奇跡（2月22日・10月22日）', 'The sun festival (22 Feb and 22 Oct)')],
    best: J('早朝。2月22日・10月22日は特別', 'Early morning; 22 Feb and 22 Oct are special'), duration: J('2時間（往復は日帰り）', '2 hours (a day trip there and back)'),
    access: J('アスワンから車で約3時間半、または国内線で約45分', 'About 3.5 hours by car from Aswan, or 45 minutes by air'),
    permit: { need: false, note: J('許可は不要です（陸路は早朝の隊列移動）。', 'No permit (road trips leave early in convoy).') },
  },
  {
    id: 'hurghada', ll: [33.8, 27.25], img: 'reef', fee: 0, days: 2, far: 'coast',
    name: J('フルガダ・紅海', 'Hurghada & the Red Sea'), area: J('紅海沿岸', 'Red Sea coast'),
    lead: J('珊瑚礁の海で、旅の終わりに休む。', 'Coral reefs, and a rest at the end of the trip.'),
    history: J('かつての小さな漁村が、紅海随一のリゾートになりました。透明度の高い海には色とりどりの珊瑚と熱帯魚が見られます。',
      'Once a fishing village, now the Red Sea’s main resort. The clear water is full of coral and tropical fish.'),
    highlights: [J('ギフトゥン島でのシュノーケリング', 'Snorkelling at Giftun Island'), J('体験ダイビング', 'Discover scuba'), J('砂漠のサンセット・ドライブ', 'A desert sunset drive'), J('ビーチリゾートでの休息', 'Beach resort days')],
    best: J('3月〜11月', 'March–November'), duration: J('2泊以上', '2 nights or more'),
    access: J('カイロから国内線で約1時間、ルクソールから車で約4時間', '1 hour by air from Cairo; about 4 hours by car from Luxor'),
    permit: { need: false, note: J('許可は不要です。', 'No permit needed.') },
  },
  {
    id: 'sinai', ll: [33.97, 28.54], img: 'desertnight', fee: 1500, days: 2, far: 'coast',
    name: J('シナイ山・聖カタリナ修道院', 'Mount Sinai & St Catherine'), area: J('シナイ半島', 'Sinai Peninsula'),
    lead: J('星空の登山と、山頂で迎える日の出。', 'A night climb under the stars and sunrise at the top.'),
    history: J('モーセが十戒を授かったと伝わる山です。麓の聖カタリナ修道院は6世紀に建てられた世界最古級の修道院で、世界遺産に登録されています。',
      'The mountain where Moses is said to have received the Ten Commandments. St Catherine’s Monastery at its foot, from the 6th century, is among the oldest working monasteries and a World Heritage site.'),
    highlights: [J('深夜出発の山頂登山（約3時間）', 'Night climb to the summit (about 3 hours)'), J('山頂からの日の出', 'Sunrise from the summit'), J('聖カタリナ修道院', 'St Catherine’s Monastery'), J('ベドウィンの村', 'A Bedouin village')],
    best: J('3月〜5月、9月〜11月', 'March–May and September–November'), duration: J('1泊2日', '2 days, 1 night'),
    access: J('シャルム・エル・シェイクから車で約3時間', 'About 3 hours by car from Sharm el-Sheikh'),
    permit: { need: false, note: J('許可は不要です（ベドウィンのガイド同行が必須）。', 'No permit (a Bedouin guide is required).') },
  },
]
export const place = (id: string) => PLACES.find((p) => p.id === id)

/* ================= tours ================= */
export interface Row { time: string; place: Tx; move: Tx }
export interface Day { title: Tx; rows: Row[] }
export interface Tour {
  id: string
  img: string
  name: Tx
  catch: Tx
  days: number
  daysLabel: Tx
  price: number | null // from, per person, JPY
  season: Tx
  effort: 1 | 2 | 3
  max: Tx
  itinerary: Day[]
  places: string[]
  includes: Tx[]
  excludes: Tx[]
  guide: Tx
  languages: Tx[]
  permits: { name: Tx; lead: Tx }[]
  warnings: Tx[]
  faq: { q: Tx; a: Tx }[]
  gallery: string[]
  similar: string[]
}

const M = {
  car: J('専用車', 'Private car'), walk: J('徒歩', 'On foot'), fly: J('国内線', 'Domestic flight'), ship: J('クルーズ船', 'Cruise ship'),
  boat: J('ボート', 'Boat'), van: J('4WD', '4WD'), none: J('—', '—'), balloon: J('熱気球', 'Balloon'),
}
const R = (time: string, ja: string, en: string, move: Tx): Row => ({ time, place: J(ja, en), move })

const INC_STD = [J('ホテル（4つ星・2名1室）', 'Hotels (4-star, twin share)'), J('日本語ガイド（全行程）', 'Japanese-speaking guide throughout'), J('専用車での移動・空港送迎', 'Private transport and airport transfers'), J('行程内の入場料', 'Entrance fees in the itinerary'), J('行程表記載の食事', 'Meals listed in the itinerary')]
const EXC_STD = [J('日本〜エジプトの国際線航空券', 'International flights to and from Egypt'), J('ガイド・ドライバーへのチップ', 'Tips for guides and drivers'), J('エジプト入国ビザ（25米ドル）', 'Egyptian entry visa (US$25)'), J('海外旅行保険', 'Travel insurance'), J('飲み物・お土産などの個人的な費用', 'Drinks, souvenirs and personal expenses')]
const WARN_STD = [J('5〜9月の日中は40℃を超えることがあります。帽子・日焼け止め・水分補給を。', 'From May to September days can pass 40 °C: bring a hat, sunscreen and drink often.'), J('モスクや教会では肩と膝を覆う服装で。女性はスカーフがあると安心です。', 'Cover shoulders and knees in mosques and churches; women may want a scarf.'), J('水道水は飲まず、ボトル入りの水を。氷にもご注意ください。', 'Drink bottled water only, and be careful with ice.')]

export const TOURS: Tour[] = [
  {
    id: 'classic', img: 'orangepyr', days: 9, price: 398000, effort: 2,
    name: J('クラシック周遊', 'Classic Egypt'), daysLabel: J('9日間（8〜10日で調整可）', '9 days (8–10 adjustable)'),
    catch: J('ピラミッドからナイル、アブシンベルまで。はじめてのエジプトに、すべてを。', 'From the pyramids to the Nile and Abu Simbel: everything, for a first visit.'),
    season: J('10月〜4月', 'October–April'), max: J('12名', '12 people'),
    itinerary: [
      { title: J('カイロ到着', 'Arrive in Cairo'), rows: [R('夜', 'カイロ国際空港でガイドがお出迎え', 'Your guide meets you at Cairo airport', M.car), R('', 'ギザのホテルへ（ピラミッドビュー）', 'Hotel in Giza with a pyramid view', M.car)] },
      { title: J('ギザと大エジプト博物館', 'Giza and the Grand Egyptian Museum'), rows: [R('08:00', '三大ピラミッドとパノラマポイント', 'The three pyramids and the panorama point', M.car), R('11:00', 'スフィンクスと河岸神殿', 'The Sphinx and the Valley Temple', M.walk), R('14:00', '大エジプト博物館', 'Grand Egyptian Museum', M.car)] },
      { title: J('カイロ旧市街、ルクソールへ', 'Old Cairo, then Luxor'), rows: [R('09:00', 'イスラム地区とハン・ハリーリ市場', 'Islamic Cairo and Khan el-Khalili', M.car), R('19:30', 'ルクソールへ移動', 'Fly to Luxor', M.fly)] },
      { title: J('ルクソール西岸、乗船', 'Luxor West Bank, board the ship'), rows: [R('05:30', '熱気球（オプション）', 'Balloon flight (option)', M.balloon), R('08:00', '王家の谷', 'Valley of the Kings', M.car), R('11:00', 'ハトシェプスト女王葬祭殿', 'Temple of Hatshepsut', M.car), R('15:00', 'クルーズ船に乗船', 'Board the cruise ship', M.car)] },
      { title: J('カルナック神殿', 'Karnak'), rows: [R('07:00', 'カルナック神殿', 'Karnak Temple', M.car), R('18:00', 'ルクソール神殿（夜間）', 'Luxor Temple by night', M.car), R('夜', 'エドフへ航行', 'Sail to Edfu', M.ship)] },
      { title: J('エドフとコム・オンボ', 'Edfu and Kom Ombo'), rows: [R('08:00', 'ホルス神殿（エドフ）', 'Temple of Horus, Edfu', M.car), R('17:00', 'コム・オンボ神殿', 'Kom Ombo Temple', M.walk)] },
      { title: J('アスワン', 'Aswan'), rows: [R('09:00', 'フィラエ神殿', 'Philae Temple', M.boat), R('16:00', 'フェルーカで夕暮れのナイルへ', 'Sunset felucca on the Nile', M.boat)] },
      { title: J('アブシンベル、カイロへ', 'Abu Simbel, back to Cairo'), rows: [R('04:30', 'アブシンベル神殿', 'Abu Simbel', M.car), R('20:00', 'カイロへ移動', 'Fly to Cairo', M.fly)] },
      { title: J('帰国', 'Departure'), rows: [R('', 'カイロ国際空港へお送り', 'Transfer to Cairo airport', M.car)] },
    ],
    places: ['cairo', 'gem', 'luxor', 'valley', 'karnak', 'aswan', 'abusimbel'],
    includes: [...INC_STD, J('ナイル川クルーズ3泊（全食事付き）', 'Three nights on a Nile cruise, all meals'), J('国内線2区間', 'Two domestic flights')],
    excludes: EXC_STD,
    guide: J('同じ日本語ガイドが空港の出迎えから見送りまで同行します。', 'The same Japanese-speaking guide stays with you from arrival to departure.'),
    languages: [J('日本語', 'Japanese'), J('英語', 'English')],
    permits: [{ name: J('通常の遺跡見学は許可不要', 'No permit for standard sightseeing'), lead: J('—', '—') }, { name: J('撮影機材（三脚・プロ用カメラ）の持ち込み', 'Tripods and professional cameras'), lead: J('約2〜4週間', 'About 2–4 weeks') }],
    warnings: [...WARN_STD, J('アブシンベルへは早朝4時台に出発します。前日は早めにお休みください。', 'The road to Abu Simbel leaves before 5 a.m.; get an early night.')],
    faq: [
      { q: J('日程を短くできますか？', 'Can the trip be shorter?'), a: J('アブシンベルを省くと8日間、白砂漠を加えると10日間になります。', 'Without Abu Simbel it becomes 8 days; add the White Desert for 10.') },
      { q: J('一人でも参加できますか？', 'Can I travel alone?'), a: J('はい。1名様から催行し、一人部屋追加料金で手配します。', 'Yes. We run it from one traveller, with a single-room supplement.') },
    ],
    gallery: ['gizaday', 'sphinx', 'karnak2', 'balloon2', 'philae', 'abusimbel'],
    similar: ['nile', 'private', 'three'],
  },
  {
    id: 'three', img: 'caravan', days: 3, price: 128000, effort: 1,
    name: J('3日間ハイライト', 'Three-day highlights'), daysLabel: J('3日間', '3 days'),
    catch: J('ギザ、サッカラ、大エジプト博物館。短い休みでも、エジプトの核心へ。', 'Giza, Saqqara and the Grand Egyptian Museum: the heart of Egypt on a short break.'),
    season: J('通年（夏は朝の観光）', 'All year (mornings in summer)'), max: J('10名', '10 people'),
    itinerary: [
      { title: J('ピラミッドと博物館', 'Pyramids and the museum'), rows: [R('08:00', '三大ピラミッドとスフィンクス', 'The pyramids and the Sphinx', M.car), R('13:00', 'ピラミッドを望むレストランで昼食', 'Lunch facing the pyramids', M.walk), R('15:00', '大エジプト博物館', 'Grand Egyptian Museum', M.car)] },
      { title: J('サッカラとメンフィス', 'Saqqara and Memphis'), rows: [R('08:30', 'ジョセル王の階段ピラミッド', 'Djoser’s Step Pyramid', M.car), R('11:30', 'メンフィス野外博物館', 'Memphis open-air museum', M.car), R('16:00', 'オールドカイロ（コプト地区）', 'Coptic Old Cairo', M.car)] },
      { title: J('市場と帰国', 'Bazaar and departure'), rows: [R('09:00', 'ハン・ハリーリ市場', 'Khan el-Khalili bazaar', M.car), R('', 'カイロ国際空港へ', 'Transfer to Cairo airport', M.car)] },
    ],
    places: ['cairo', 'gem'],
    includes: INC_STD, excludes: EXC_STD,
    guide: J('日本語ガイドが3日間同行します。', 'A Japanese-speaking guide for all three days.'),
    languages: [J('日本語', 'Japanese'), J('英語', 'English')],
    permits: [{ name: J('許可は不要です', 'No permit needed'), lead: J('—', '—') }],
    warnings: WARN_STD,
    faq: [{ q: J('乗り継ぎの合間でも参加できますか？', 'Can I join during a layover?'), a: J('空港発着に変更できます。到着・出発便をお知らせください。', 'Yes, it can start and end at the airport. Tell us your flights.') }],
    gallery: ['gizaday', 'sphinx', 'gem2', 'tower'],
    similar: ['day', 'classic'],
  },
  {
    id: 'day', img: 'gem2', days: 1, price: 28000, effort: 1,
    name: J('日帰りツアー', 'Day tour'), daysLabel: J('1日（約9時間）', '1 day (about 9 hours)'),
    catch: J('出張や乗り継ぎの合間に、ピラミッドとツタンカーメンへ。', 'Between meetings or flights: the pyramids and Tutankhamun.'),
    season: J('通年', 'All year'), max: J('10名', '10 people'),
    itinerary: [
      { title: J('ギザ一日観光', 'A day in Giza'), rows: [R('08:00', 'ホテルまたは空港でお迎え', 'Pickup at your hotel or the airport', M.car), R('09:00', '三大ピラミッド', 'The three pyramids', M.car), R('11:00', 'スフィンクス', 'The Sphinx', M.walk), R('13:00', '昼食', 'Lunch', M.walk), R('14:30', '大エジプト博物館', 'Grand Egyptian Museum', M.car), R('18:00', 'ホテルまたは空港へ', 'Back to your hotel or the airport', M.car)] },
    ],
    places: ['cairo', 'gem'],
    includes: [J('日本語ガイド', 'Japanese-speaking guide'), J('専用車（送迎含む）', 'Private car with pickup'), J('入場料', 'Entrance fees'), J('昼食', 'Lunch')],
    excludes: [J('ピラミッド内部の入場券', 'Tickets to go inside a pyramid'), J('チップ', 'Tips'), J('個人的な費用', 'Personal expenses')],
    guide: J('日本語ガイドが終日ご案内します。', 'A Japanese-speaking guide for the whole day.'),
    languages: [J('日本語', 'Japanese'), J('英語', 'English')],
    permits: [{ name: J('許可は不要です', 'No permit needed'), lead: J('—', '—') }],
    warnings: [WARN_STD[0], WARN_STD[2]],
    faq: [{ q: J('前日の予約でも大丈夫ですか？', 'Can I book the day before?'), a: J('ガイドの空きがあれば可能です。お急ぎの場合はLINEでご連絡ください。', 'If a guide is free, yes. Message us on LINE when it is urgent.') }],
    gallery: ['sunpyr', 'sphinx', 'gem'],
    similar: ['three', 'classic'],
  },
  {
    id: 'nile', img: 'cruise', days: 5, price: 238000, effort: 1,
    name: J('ナイル川クルーズ', 'Nile cruise'), daysLabel: J('5日間（4泊）', '5 days (4 nights)'),
    catch: J('ルクソールからアスワンへ。神殿に寄港しながら、川をさかのぼる船旅。', 'Luxor to Aswan, upstream by ship, docking at the temples.'),
    season: J('10月〜4月', 'October–April'), max: J('12名', '12 people'),
    itinerary: [
      { title: J('ルクソールで乗船', 'Board in Luxor'), rows: [R('12:00', 'ルクソール空港でお出迎え・乗船', 'Airport pickup and boarding', M.car), R('16:00', 'カルナック神殿', 'Karnak Temple', M.car)] },
      { title: J('西岸と航行', 'West Bank and sailing'), rows: [R('07:00', '王家の谷・ハトシェプスト葬祭殿', 'Valley of the Kings and Hatshepsut', M.car), R('13:00', 'エスナへ航行', 'Sail to Esna', M.ship)] },
      { title: J('エドフとコム・オンボ', 'Edfu and Kom Ombo'), rows: [R('08:00', 'ホルス神殿', 'Temple of Horus', M.car), R('17:00', 'コム・オンボ神殿', 'Kom Ombo Temple', M.walk)] },
      { title: J('アスワン', 'Aswan'), rows: [R('09:00', 'フィラエ神殿', 'Philae Temple', M.boat), R('16:00', 'フェルーカとヌビア村', 'Felucca and a Nubian village', M.boat)] },
      { title: J('下船', 'Disembark'), rows: [R('09:00', '下船・アスワン空港へ', 'Disembark and transfer to Aswan airport', M.car)] },
    ],
    places: ['luxor', 'karnak', 'valley', 'aswan'],
    includes: [J('5つ星クルーズ船4泊（全食事付き）', 'Four nights on a 5-star cruise, all meals'), J('日本語ガイド', 'Japanese-speaking guide'), J('寄港地での観光と入場料', 'Shore visits and entrance fees'), J('空港送迎', 'Airport transfers')],
    excludes: EXC_STD,
    guide: J('乗船から下船まで日本語ガイドが同行します。', 'A Japanese-speaking guide from boarding to disembarking.'),
    languages: [J('日本語', 'Japanese'), J('英語', 'English')],
    permits: [{ name: J('許可は不要です', 'No permit needed'), lead: J('—', '—') }],
    warnings: [...WARN_STD, J('船内の夕食はドレスコード（スマートカジュアル）があります。', 'Dinner on board is smart casual.')],
    faq: [{ q: J('逆方向（アスワン発）もありますか？', 'Is there an Aswan-to-Luxor version?'), a: J('はい。アスワン発は3泊4日になります。', 'Yes: from Aswan it is 4 days, 3 nights.') }],
    gallery: ['cruise', 'nilesun', 'redsail', 'karnak'],
    similar: ['classic', 'private'],
  },
  {
    id: 'private', img: 'hatshepsut', days: 10, price: 698000, effort: 3,
    name: J('特別許可プライベート', 'Private permit tours'), daysLabel: J('10日間（要事前申請）', '10 days (permits in advance)'),
    catch: J('一般公開されていない墓、閉館後の遺跡。許可を取り、少人数だけで。', 'Closed tombs and sites after hours, opened by permit for your group alone.'),
    season: J('10月〜4月', 'October–April'), max: J('6名', '6 people'),
    itinerary: [
      { title: J('カイロ到着', 'Arrive in Cairo'), rows: [R('夜', '空港でお出迎え（ファストトラック）', 'Airport meet with fast track', M.car)] },
      { title: J('ギザの特別見学', 'Giza by special access'), rows: [R('06:00', '開門前のピラミッド地区（特別許可）', 'The pyramids before opening (permit)', M.car), R('10:00', '大ピラミッド内部', 'Inside the Great Pyramid', M.walk), R('15:00', '大エジプト博物館（専門ガイド）', 'Grand Egyptian Museum with an Egyptologist', M.car)] },
      { title: J('サッカラの非公開墓', 'Closed tombs at Saqqara'), rows: [R('08:00', '特別公開の貴族墓（許可）', 'Nobles’ tombs by special access', M.car), R('14:00', 'セラペウム', 'The Serapeum', M.walk)] },
      { title: J('白砂漠へ', 'To the White Desert'), rows: [R('07:00', 'バハレイヤ・黒砂漠', 'Bahariya and the Black Desert', M.van), R('17:00', '白砂漠でキャンプ泊', 'Camp in the White Desert', M.van)] },
      { title: J('カイロへ戻る', 'Back to Cairo'), rows: [R('06:00', '砂漠の日の出', 'Sunrise in the desert', M.walk), R('15:00', 'カイロへ', 'Drive to Cairo', M.van)] },
      { title: J('ルクソールへ', 'To Luxor'), rows: [R('09:00', 'ルクソールへ移動', 'Fly to Luxor', M.fly), R('16:00', 'カルナック神殿', 'Karnak Temple', M.car)] },
      { title: J('西岸の特別公開墓', 'Special tombs of the West Bank'), rows: [R('06:00', 'セティ1世王墓（特別チケット）', 'Tomb of Seti I (special ticket)', M.car), R('10:00', '王妃の谷・ネフェルタリの墓', 'Valley of the Queens, tomb of Nefertari', M.car)] },
      { title: J('アスワン', 'Aswan'), rows: [R('09:00', 'アスワンへ', 'Drive to Aswan', M.car), R('16:00', 'フィラエ神殿', 'Philae Temple', M.boat)] },
      { title: J('アブシンベル', 'Abu Simbel'), rows: [R('07:00', 'アブシンベルへ（国内線）', 'Fly to Abu Simbel', M.fly), R('19:00', '音と光のショー・宿泊', 'Sound and light show, overnight', M.walk)] },
      { title: J('帰国', 'Departure'), rows: [R('', 'カイロ経由で帰国', 'Fly home via Cairo', M.fly)] },
    ],
    places: ['cairo', 'gem', 'white', 'karnak', 'valley', 'aswan', 'abusimbel'],
    includes: [J('5つ星ホテル・砂漠キャンプ', '5-star hotels and a desert camp'), J('エジプト考古学者の専属ガイド＋日本語ガイド', 'A private Egyptologist plus a Japanese-speaking guide'), J('すべての特別許可の申請と費用', 'All special permits, applied for and paid'), J('専用車・4WD・国内線3区間', 'Private car, 4WD and three domestic flights'), J('全食事', 'All meals')],
    excludes: EXC_STD,
    guide: J('エジプト考古学者と日本語ガイドの2名体制でご案内します。', 'Guided by an Egyptologist together with a Japanese-speaking guide.'),
    languages: [J('日本語', 'Japanese'), J('英語', 'English')],
    permits: [
      { name: J('開門前・閉館後の遺跡見学（観光考古省）', 'Before-opening and after-hours access (Ministry of Tourism and Antiquities)'), lead: J('約4〜6週間', 'About 4–6 weeks') },
      { name: J('非公開墓の特別公開', 'Opening of closed tombs'), lead: J('約4〜6週間', 'About 4–6 weeks') },
      { name: J('西方砂漠の通行許可', 'Western Desert travel permit'), lead: J('約10〜14日', 'About 10–14 days') },
      { name: J('撮影許可（業務・ドローン）', 'Filming permits (commercial or drone)'), lead: J('約6〜8週間', 'About 6–8 weeks') },
    ],
    warnings: [...WARN_STD, J('許可の取得状況により、見学日が前後することがあります。', 'Visit days can move depending on when permits are granted.'), J('砂漠キャンプは夜間10℃以下になります。防寒着をご用意ください。', 'Desert nights drop below 10 °C; bring warm clothes.')],
    faq: [
      { q: J('どのくらい前に申し込めばよいですか？', 'How far ahead should I book?'), a: J('許可の申請に時間がかかるため、出発の2か月前までをおすすめします。', 'Permits take time; we recommend at least two months before you travel.') },
      { q: J('許可が下りなかった場合は？', 'What if a permit is refused?'), a: J('代替の見学先をご提案し、差額を返金します。申請手数料は返金できません。', 'We propose an alternative and refund the difference; application fees are non-refundable.') },
    ],
    gallery: ['hatshepsut', 'tomb', 'white', 'milkyway', 'relief', 'abusimbel'],
    similar: ['classic', 'nile'],
  },
  {
    id: 'free', img: 'milkyway', days: 0, price: null, effort: 2,
    name: J('オーダーメイド', 'Tailor-made'), daysLabel: J('日数自由', 'Any length'),
    catch: J('日数・行き先・ガイドの言語・人数を選ぶと、その場で費用がわかります。', 'Choose days, places, guide language and group size, and see the cost straight away.'),
    season: J('通年', 'All year'), max: J('制限なし', 'No limit'),
    itinerary: [
      { title: J('例：ご到着', 'e.g. Arrival'), rows: [R('', 'ご希望の空港でお出迎え', 'Meet at the airport you choose', M.car)] },
      { title: J('例：ご希望の名所', 'e.g. Places you choose'), rows: [R('', 'シミュレーターで選んだ名所を、移動時間を考えて並べます', 'We order the places you choose by travel time', M.car)] },
      { title: J('例：ご帰国', 'e.g. Departure'), rows: [R('', '空港へお送り', 'Transfer to the airport', M.car)] },
    ],
    places: [],
    includes: [J('選んだホテルのグレード', 'Hotels at the grade you choose'), J('選んだ言語のガイド', 'A guide in the language you choose'), J('専用車・必要な国内移動', 'Private car and any domestic travel'), J('選んだ名所の入場料', 'Entrance fees for the places you choose'), J('朝食・昼食', 'Breakfast and lunch')],
    excludes: EXC_STD,
    guide: J('日本語ガイドを標準とし、英語ガイドも選べます。', 'Japanese-speaking guides as standard; English guides on request.'),
    languages: [J('日本語', 'Japanese'), J('英語', 'English')],
    permits: [{ name: J('選んだ名所により異なります（シミュレーターに表示）', 'Depends on the places (shown in the planner)'), lead: J('約10日〜6週間', '10 days to 6 weeks') }],
    warnings: WARN_STD,
    faq: [{ q: J('シミュレーターの金額で確定ですか？', 'Is the planner price final?'), a: J('目安です。ご希望を伺ったうえで、正式なお見積もりと日程表をお送りします。', 'It is an estimate. We send a formal quote and itinerary after we hear from you.') }],
    gallery: ['milkyway', 'white', 'reef', 'desertnight'],
    similar: ['classic', 'private'],
  },
]
export const tour = (id: string) => TOURS.find((x) => x.id === id)

/* ================= options ================= */
export interface Option { id: string; name: Tx; desc: Tx; price: number; unit: Tx; img?: string }
const PP = J('1名', 'per person'), GR = J('1グループ', 'per group')
export const OPTIONS: Option[] = [
  { id: 'balloon', img: 'balloon2', price: 22000, unit: PP, name: J('ルクソールの熱気球', 'Balloon over Luxor'), desc: J('夜明けの西岸を上空から。約45分のフライト。', 'The West Bank at dawn, about 45 minutes in the air.') },
  { id: 'sound', img: 'gizanight', price: 6000, unit: PP, name: J('ピラミッドの音と光のショー', 'Pyramids sound and light show'), desc: J('日本語の音声ガイド付きで夜のギザへ。', 'Giza at night, with a Japanese audio guide.') },
  { id: 'felucca', img: 'redsail', price: 5000, unit: PP, name: J('サンセット・フェルーカ', 'Sunset felucca'), desc: J('帆船で夕暮れのナイルを1時間。', 'An hour on the Nile under sail at sunset.') },
  { id: 'pyramid', img: 'gizaday', price: 9000, unit: PP, name: J('大ピラミッド内部見学', 'Inside the Great Pyramid'), desc: J('大回廊と王の間へ。人数制限があります。', 'The Grand Gallery and the King’s Chamber; numbers are limited.') },
  { id: 'nefertari', img: 'tomb', price: 26000, unit: PP, name: J('ネフェルタリの墓', 'Tomb of Nefertari'), desc: J('「最も美しい墓」と呼ばれる王妃の墓。見学10分。', 'The queen’s tomb called the most beautiful in Egypt; 10 minutes inside.') },
  { id: 'abuflight', img: 'abusimbel', price: 38000, unit: PP, name: J('アブシンベル往復フライト', 'Abu Simbel by air'), desc: J('早朝の陸路移動の代わりに、片道45分の空路で。', 'Fly 45 minutes each way instead of the early road trip.') },
  { id: 'camp', img: 'milkyway', price: 45000, unit: PP, name: J('白砂漠キャンプ1泊', 'One night in the White Desert'), desc: J('4WDで砂漠へ。焚き火の夕食と星空。', 'By 4WD into the desert, with a campfire dinner and the stars.') },
  { id: 'photo', img: 'sunpyr', price: 60000, unit: GR, name: J('専属フォトグラファー', 'Private photographer'), desc: J('ピラミッドで半日撮影。データ100枚以上。', 'A half-day shoot at the pyramids; over 100 edited photos.') },
  { id: 'fast', img: 'tower', price: 7000, unit: PP, name: J('空港ファストトラック', 'Airport fast track'), desc: J('入国審査とビザ取得をスタッフがサポート。', 'Our staff help you through the visa and passport queues.') },
  { id: 'sim', price: 3000, unit: PP, name: J('現地SIM・Wi-Fi', 'Local SIM or Wi-Fi'), desc: J('到着時にお渡し。データ20GB。', 'Handed over on arrival, 20 GB of data.') },
]

/* ================= cancellation ================= */
export const CANCEL = [
  { when: J('旅行開始日の30日前まで', 'Up to 30 days before departure'), fee: J('無料', 'Free') },
  { when: J('29日前〜15日前', '29 to 15 days before'), fee: J('旅行代金の10%', '10% of the tour price') },
  { when: J('14日前〜8日前', '14 to 8 days before'), fee: J('旅行代金の20%', '20%') },
  { when: J('7日前〜3日前', '7 to 3 days before'), fee: J('旅行代金の30%', '30%') },
  { when: J('2日前〜前日', '2 days to the day before'), fee: J('旅行代金の50%', '50%') },
  { when: J('当日・無連絡不参加', 'On the day, or no-show'), fee: J('旅行代金の100%', '100%') },
]
export const CANCEL_NOTES = [
  J('特別許可の申請手数料、発券済みの国内線航空券は、時期にかかわらず返金できません。', 'Special-permit application fees and issued domestic tickets are non-refundable at any time.'),
  J('天災・政情・運航停止など当社の責任によらない中止の場合、未催行分を返金します。', 'If a trip is cancelled for reasons beyond our control, such as disasters, unrest or suspended flights, we refund the part not delivered.'),
  J('お客様のご都合による日程変更は、30日前までは無料で承ります。', 'Date changes at your request are free up to 30 days before departure.'),
  J('キャンセルのご連絡は、メールまたはLINEで受け付けます。受信日時を基準とします。', 'Cancel by email or LINE; the time we receive it counts.'),
]

/* ================= FAQ ================= */
export const FAQ: { cat: Tx; items: { q: Tx; a: Tx }[] }[] = [
  {
    cat: J('お申し込み', 'Booking'), items: [
      { q: J('申し込みから出発まで、どのような流れですか？', 'What happens between booking and departure?'), a: J('お申し込みフォーム送信後、2営業日以内に日程とお見積もりをお送りします。内容にご同意いただくと、契約書と最終日程表を発行し、ご入金で手配が確定します。', 'Within two business days of your form we send an itinerary and quote. Once you agree, we issue the contract and final schedule, and your payment confirms the booking.') },
      { q: J('支払い方法は？', 'How do I pay?'), a: J('銀行振込（日本円）とクレジットカードに対応しています。ご契約時に旅行代金の30%、出発30日前までに残金をお支払いください。', 'Bank transfer in yen or credit card. 30% at contract, the balance 30 days before departure.') },
      { q: J('何名から催行しますか？', 'What is the minimum group size?'), a: J('すべてのツアーを1名様から催行します。', 'Every tour runs from one traveller.') },
    ],
  },
  {
    cat: J('現地での旅', 'In Egypt'), items: [
      { q: J('ガイドは本当に日本語を話せますか？', 'Does the guide really speak Japanese?'), a: J('はい。日本語検定を持つエジプト人ガイドが、空港から最終日まで同行します。', 'Yes. Egyptian guides with Japanese-language certificates stay with you from the airport to your last day.') },
      { q: J('治安は大丈夫ですか？', 'Is Egypt safe?'), a: J('主要な観光地は警備が行き届いています。外務省の海外安全情報を確認し、危険情報のある地域は行程に含めません。', 'Major sites are well policed. We follow Japan’s Ministry of Foreign Affairs advice and never include areas under warning.') },
      { q: J('食事が合うか心配です。', 'Will the food suit me?'), a: J('ホテルでは洋食・和食に近いメニューも選べます。アレルギーや食事制限は事前にお知らせください。', 'Hotels offer Western and near-Japanese dishes. Tell us about allergies or diets in advance.') },
    ],
  },
  {
    cat: J('入国と準備', 'Entry and packing'), items: [
      { q: J('ビザは必要ですか？', 'Do I need a visa?'), a: J('日本国籍の方は、空港で観光ビザ（25米ドル）を取得できます。事前のe-Visaも可能です。', 'Japanese passport holders can buy a tourist visa on arrival (US$25), or get an e-Visa in advance.') },
      { q: J('パスポートの残存期間は？', 'How long must my passport be valid?'), a: J('入国時に6か月以上必要です。', 'At least six months on entry.') },
      { q: J('どんな服装がよいですか？', 'What should I wear?'), a: J('通気性のよい長袖・長ズボンと帽子をおすすめします。冬（12〜2月）の朝晩は冷えるので上着を。', 'Breathable long sleeves, long trousers and a hat. Winter mornings and evenings (Dec–Feb) are cool, so pack a jacket.') },
    ],
  },
]

/* ================= journal ================= */
export interface Post { id: string; cat: 'custom' | 'caution' | 'news'; date: string; img?: string; title: Tx; lead: Tx; body: Tx[] }
export const CATS: Record<Post['cat'], Tx> = { custom: J('習慣と伝統', 'Customs'), caution: J('旅の注意', 'Travel tips'), news: J('エジプトと日本のニュース', 'Egypt & Japan news') }
export const POSTS: Post[] = [
  {
    id: 'gem-open', cat: 'news', date: '2026-11-20', img: 'gem',
    title: J('大エジプト博物館、全館公開から1年', 'A year of the fully open Grand Egyptian Museum'), lead: J('ツタンカーメンの至宝がそろう新博物館。混雑を避けて見るコツをまとめました。', 'Tutankhamun’s treasures in one museum, and how to avoid the crowds.'),
    body: [J('ギザのピラミッド近くに建つ大エジプト博物館は、全館公開から1年を迎えました。ツタンカーメン王墓の副葬品がはじめて一か所にそろい、日本からの来館者も増えています。', 'The Grand Egyptian Museum next to the pyramids has now been fully open for a year. Tutankhamun’s grave goods are shown together for the first time, and visitors from Japan keep growing.'), J('混雑を避けるには、午後の入館がおすすめです。午前中はピラミッド、午後に博物館という順番で回ると、どちらもゆっくり見学できます。', 'Afternoons are quieter. Do the pyramids in the morning and the museum after lunch to enjoy both.'), J('※ニュース記事はデザイン用のサンプルです。公開時に最新情報へ更新します。', 'Note: news items are samples for the design and will be updated at launch.')],
  },
  {
    id: 'flights', cat: 'news', date: '2026-10-02',  img: 'tower',
    title: J('日本〜カイロの空の便', 'Flights between Japan and Cairo'), lead: J('直行便と乗り継ぎ便、どちらを選ぶ？', 'Direct or connecting: which should you choose?'),
    body: [J('成田〜カイロには直行便が運航されており、所要時間は約14時間です。中東の都市を経由する乗り継ぎ便も多く、日程や料金で選べます。', 'There is a direct Narita–Cairo service of about 14 hours, and many connections through Middle Eastern hubs, so you can choose by schedule and fare.'), J('当社では航空券の手配は行っていませんが、到着便に合わせて空港でお出迎えします。', 'We do not sell international flights, but we meet every arrival at the airport.'), J('※運航状況は変わることがあります。最新情報は各航空会社でご確認ください。', 'Note: schedules change; check with the airlines for current information.')],
  },
  {
    id: 'ramadan', cat: 'custom', date: '2026-09-14', img: 'nilesun',
    title: J('ラマダン中の旅とマナー', 'Travelling during Ramadan'), lead: J('断食月のエジプトは、夜がいちばんにぎやか。', 'In the fasting month, Egypt comes alive at night.'),
    body: [J('ラマダン中、イスラム教徒は日の出から日没まで飲食をしません。観光地は通常どおり見学できますが、営業時間が短くなることがあります。', 'During Ramadan Muslims do not eat or drink from sunrise to sunset. Sites stay open, though hours may be shorter.'), J('日中に人前で飲食するのは控えめに。日没後のイフタール（断食明けの食事）の時間には、街じゅうが明るく活気づきます。', 'Eat and drink discreetly in public by day. After sunset, iftar fills the streets with light and life.')],
  },
  {
    id: 'tips', cat: 'custom', date: '2026-08-30', img: 'caravan',
    title: J('チップ（バクシーシ）の目安', 'How much to tip'), lead: J('エジプトでは、ちょっとしたお礼にチップを渡す習慣があります。', 'Small tips are part of everyday thanks in Egypt.'),
    body: [J('レストランでは会計の10%程度、ホテルのポーターには荷物1個につき20エジプトポンドほどが目安です。', 'About 10% in restaurants, and around 20 Egyptian pounds per bag for hotel porters.'), J('ガイドとドライバーへのチップは、最終日にまとめて渡す方が多いです。小額紙幣を用意しておくと便利です。', 'Most travellers tip their guide and driver together on the last day. Keep some small notes handy.')],
  },
  {
    id: 'heat', cat: 'caution', date: '2026-07-10', img: 'white',
    title: J('夏のエジプトで熱中症を防ぐ', 'Beating the summer heat'), lead: J('5〜9月は日中40℃を超える日も。', 'From May to September, days pass 40 °C.'),
    body: [J('観光は朝の涼しい時間に集中し、昼は屋内やホテルで休むのが基本です。', 'Sightsee in the cool of the morning and rest indoors at midday.'), J('つばの広い帽子、サングラス、日焼け止め、そして1日2リットル以上の水を。ガイドは常に冷えた水を用意しています。', 'A wide hat, sunglasses, sunscreen and over two litres of water a day. Your guide always carries cold water.')],
  },
  {
    id: 'photo-rules', cat: 'caution', date: '2026-06-05', img: 'karnak2',
    title: J('遺跡での写真撮影ルール', 'Photo rules at the sites'), lead: J('スマートフォンは多くの遺跡で撮影できますが、例外もあります。', 'Phones are fine at most sites, with some exceptions.'),
    body: [J('スマートフォンでの撮影は多くの遺跡で無料です。三脚やプロ用カメラは別途チケットや許可が必要です。', 'Phone photos are free at most sites. Tripods and professional cameras need extra tickets or permits.'), J('王家の谷の一部の墓など、撮影禁止の場所もあります。フラッシュは壁画を傷めるので使用しないでください。', 'Some places, like certain tombs in the Valley of the Kings, ban photos. Never use flash: it damages the paintings.')],
  },
]

/* ================= reviews (design samples) ================= */
export const REVIEWS: { who: Tx; tour: string; text: Tx }[] = [
  { who: J('60代・ご夫婦', 'Couple in their 60s'), tour: 'classic', text: J('ガイドさんが最初から最後まで同じ方で、安心して旅ができました。アブシンベルの朝日は一生忘れません。', 'The same guide from start to finish made us feel completely at ease. We will never forget sunrise at Abu Simbel.') },
  { who: J('30代・お一人', 'Solo traveller in her 30s'), tour: 'private', text: J('ネフェルタリの墓を少人数で見られたのは特別な体験でした。許可の手続きもすべてお任せできました。', 'Seeing Nefertari’s tomb with so few people was special, and they handled every permit.') },
  { who: J('40代・家族4名', 'Family of four'), tour: 'nile', text: J('子ども連れでもクルーズは快適でした。日本語の日程表と契約書があり、出発前から安心でした。', 'The cruise was easy with children, and the Japanese schedule and contract reassured us before we left.') },
]

/* ================= planner pricing (sample, JPY) ================= */
export const PRICING = {
  hotel: { 3: 8000, 4: 14000, 5: 26000 } as Record<number, number>, // per person per night, twin share
  guide: { ja: 30000, en: 16000 } as Record<string, number>, // per group per day
  vehicle: (n: number) => (n <= 3 ? 12000 : n <= 7 ? 18000 : 28000), // per group per day
  meals: 4000, // per person per day
  flight: 25000, // per person, once if any place needs a flight
  desert: 20000, // per group per desert day (4WD)
  coast: 18000, // per person, once (transfer to the Red Sea or Sinai)
  service: 0.1, // planning, permits and support
}
