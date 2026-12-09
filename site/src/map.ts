// Egypt drawn from real coordinates (lon, lat), simplified.
type P = [number, number]

const W = 560, H = 540
const LON0 = 24.4, LAT0 = 31.9, K = 46
const COS = Math.cos((27 * Math.PI) / 180)
export const proj = ([lon, lat]: P): P => [
  +((lon - LON0) * K * COS + 20).toFixed(1),
  +((LAT0 - lat) * K + 20).toFixed(1),
]
const path = (pts: P[], close = false) =>
  'M' + pts.map((p) => proj(p).join(' ')).join(' L') + (close ? ' Z' : '')

const smooth = (pts: P[]) => {
  const q = pts.map(proj)
  let d = `M${q[0][0]} ${q[0][1]}`
  for (let i = 1; i < q.length - 1; i++) {
    const mx = (q[i][0] + q[i + 1][0]) / 2, my = (q[i][1] + q[i + 1][1]) / 2
    d += ` Q${q[i][0]} ${q[i][1]} ${mx.toFixed(1)} ${my.toFixed(1)}`
  }
  const l = q[q.length - 1]
  return d + ` L${l[0]} ${l[1]}`
}

const BORDER: P[] = [
  [25.15, 31.6], [25.9, 31.62], [26.6, 31.48], [27.3, 31.37], [27.9, 31.1], [28.9, 30.88],
  [29.6, 31.05], [29.9, 31.2], [30.35, 31.47], [30.9, 31.55], [31.4, 31.6], [31.85, 31.53],
  [32.3, 31.27], [32.8, 31.08], [33.4, 31.15], [34.22, 31.32], [34.55, 30.4], [34.9, 29.5],
  [34.65, 28.9], [34.45, 28.1], [34.25, 27.73], [33.75, 28.2], [33.2, 28.9], [32.6, 29.9],
  [32.4, 29.6], [32.7, 28.9], [33.1, 28.35], [33.6, 27.6], [33.85, 27.15], [33.95, 26.75],
  [34.28, 26.1], [34.6, 25.6], [34.9, 25.07], [35.2, 24.5], [35.48, 23.95], [35.7, 23.9],
  [35.5, 23.5], [36.2, 22.7], [36.9, 22.0], [31.4, 22.0], [24.98, 22.0], [24.98, 29.2],
  [24.75, 30.1], [25.0, 30.9],
]

const NILE: P[] = [
  [31.6, 22.0], [31.62, 22.34], [32.2, 23.1], [32.9, 24.09], [32.93, 24.47], [32.87, 24.98],
  [32.55, 25.4], [32.64, 25.69], [32.73, 26.16], [32.24, 26.05], [31.7, 26.56], [31.18, 27.18],
  [30.85, 27.7], [30.75, 28.1], [30.95, 28.7], [31.1, 29.07], [31.25, 29.6], [31.23, 30.04],
  [31.15, 30.2],
]
const ROSETTA: P[] = [[31.15, 30.2], [30.9, 30.6], [30.55, 31.05], [30.4, 31.45]]
const DAMIETTA: P[] = [[31.15, 30.2], [31.25, 30.6], [31.55, 31.1], [31.8, 31.52]]
const NASSER: P[] = [
  [32.9, 23.95], [32.6, 23.4], [32.1, 22.9], [31.75, 22.4], [31.4, 22.0], [31.75, 22.0],
  [32.0, 22.5], [32.45, 22.9], [32.85, 23.4], [33.1, 23.8],
]

export interface Place {
  id: string
  ll: P
  ja: string
  en: string
  dja: string
  den: string
  side: 'l' | 'r'
  img?: string
}

export const PLACES: Place[] = [
  { id: 'cairo', img: 'cairo', ll: [31.2, 30.0], ja: 'カイロ・ギザ', en: 'Cairo & Giza', dja: 'ピラミッド、スフィンクス、大エジプト博物館', den: 'Pyramids, the Sphinx, Grand Egyptian Museum', side: 'r' },
  { id: 'alex', ll: [29.9, 31.2], ja: 'アレクサンドリア', en: 'Alexandria', dja: '地中海の港町と新図書館', den: 'Mediterranean port and its new library', side: 'l' },
  { id: 'siwa', ll: [25.52, 29.2], ja: 'シーワ・オアシス', en: 'Siwa Oasis', dja: '塩湖とヤシの森の砂漠の村', den: 'Salt lakes and palm groves in the desert', side: 'r' },
  { id: 'white', img: 'white', ll: [28.1, 27.3], ja: '白砂漠', en: 'White Desert', dja: '白い岩が並ぶ星空のキャンプ', den: 'Chalk rocks and a night under the stars', side: 'r' },
  { id: 'sinai', ll: [34.3, 27.95], ja: 'シナイ山・紅海', en: 'Sinai & Red Sea', dja: 'シナイ山の日の出とダイビング', den: 'Sunrise on Mount Sinai and diving', side: 'r' },
  { id: 'hurghada', img: 'reef', ll: [33.8, 27.25], ja: 'フルガダ', en: 'Hurghada', dja: '紅海のビーチリゾート', den: 'Red Sea beach resort', side: 'r' },
  { id: 'luxor', img: 'karnak', ll: [32.64, 25.69], ja: 'ルクソール', en: 'Luxor', dja: '王家の谷とカルナック神殿', den: 'Valley of the Kings and Karnak', side: 'l' },
  { id: 'aswan', img: 'felucca', ll: [32.9, 24.09], ja: 'アスワン', en: 'Aswan', dja: 'フェルーカとヌビアの村', den: 'Feluccas and Nubian villages', side: 'r' },
  { id: 'abusimbel', img: 'abusimbel2', ll: [31.62, 22.34], ja: 'アブシンベル', en: 'Abu Simbel', dja: 'ラムセス2世の大神殿', den: 'The great temple of Ramesses II', side: 'l' },
]

export function mapSVG(): string {
  const pins = PLACES.map((p, i) => {
    const [x, y] = proj(p.ll)
    const dx = p.side === 'r' ? 12 : -12
    const anchor = p.side === 'r' ? 'start' : 'end'
    return `<g class="pin" data-place="${p.id}" style="--i:${i}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="${p.ja} / ${p.en}">
      <circle class="pin-hit" r="16"/>
      <circle class="pin-halo" r="11" filter="url(#glow)"/>
      <circle class="pin-ring" r="9"/>
      <circle class="pin-dot" r="3.6"/>
      <text class="pin-ja" x="${dx}" y="-1" text-anchor="${anchor}">${p.ja}</text>
      <text class="pin-en" x="${dx}" y="12" text-anchor="${anchor}">${p.en}</text>
    </g>`
  }).join('')

  return `<svg class="egypt" viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of Egypt">
    <defs>
      <linearGradient id="nileG" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="#2b4c78"/><stop offset="1" stop-color="#1f3a5f"/>
      </linearGradient>
      <linearGradient id="landG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#2c6066"/><stop offset=".55" stop-color="#1b434a"/><stop offset="1" stop-color="#11303a"/>
      </linearGradient>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <line x1="0" y1="0" x2="0" y2="6" stroke="#d9b26a" stroke-opacity=".14" stroke-width="1"/>
      </pattern>
    </defs>
    <g class="sea-labels">
      <text x="${proj([27.2, 32.6])[0]}" y="${proj([27.2, 32.0])[1] - 6}" class="sea">MEDITERRANEAN · 地中海</text>
      <text transform="translate(${proj([35.9, 25.6]).join(' ')}) rotate(62)" class="sea">RED SEA · 紅海</text>
    </g>
    <path class="land" d="${path(BORDER, true)}"/>
    <path class="land-hatch" d="${path(BORDER, true)}" fill="url(#hatch)"/>
    <path class="coast draw" d="${path(BORDER, true)}"/>
    <path class="lake draw-fill" d="${smooth(NASSER)} Z"/>
    <path class="nile-glow" d="${smooth(NILE)}" filter="url(#glow)"/>
    <path class="nile draw" d="${smooth(NILE)}"/>
    <path class="nile-flow" d="${smooth(NILE)}"/>
    <path class="nile thin draw" d="${smooth(ROSETTA)}"/>
    <path class="nile thin draw" d="${smooth(DAMIETTA)}"/>
    <g class="pins">${pins}</g>
  </svg>`
}
