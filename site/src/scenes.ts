// Scroll scenes. Each layer loads a PNG from /img (see docs/image-prompts.md);
// until that file exists, a drawn SVG stand-in with the same framing shows instead.
const VB = 'viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"'

const layer = (cls: string, img: string, svg: string, alt = '') => `
  <div class="layer ${cls}">
    ${svg ? `<svg class="stand-in" ${VB} aria-hidden="true">${svg}</svg>` : ''}
    <img src="/img/${img}" alt="${alt}" decoding="async" loading="lazy" data-slot="${img}">
  </div>`

/* ---------- Giza ---------- */
const gizaSky = `
  <defs>
    <linearGradient id="gs" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#22324f"/><stop offset=".45" stop-color="#7d6f86"/>
      <stop offset=".62" stop-color="#e5a77a"/><stop offset="1" stop-color="#f1d3a6"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#gs)"/>
  <circle cx="420" cy="560" r="58" fill="#f6dcae" opacity=".9"/>
  <g fill="#f3e2cc" opacity=".35">
    <rect x="80" y="300" width="560" height="10" rx="5"/><rect x="900" y="250" width="480" height="8" rx="4"/>
    <rect x="1100" y="380" width="380" height="7" rx="3.5"/>
  </g>`

const gizaPyramids = `
  <path d="M0 610 Q400 570 800 600 T1600 590 V900 H0Z" fill="#d7b07c"/>
  <polygon points="1290,612 1405,470 1470,612" fill="#d8b17e"/><polygon points="1405,470 1470,612 1530,612" fill="#9b8a86"/>
  <polygon points="760,612 1000,300 1060,612" fill="#e2bd86"/><polygon points="1000,300 1060,612 1240,612" fill="#8f8189"/>
  <polygon points="1100,612 1220,350 1260,612" fill="#dcb27b"/><polygon points="1220,350 1260,612 1380,612" fill="#887a84"/>
  <polygon points="1206,380 1220,350 1234,380" fill="#efdcbf"/>
  <path d="M0 640 Q500 610 900 650 T1600 630 V900 H0Z" fill="#c99c64"/>
  <g stroke="#b4874f" stroke-width="2" fill="none" opacity=".5">
    <path d="M60 700 Q300 680 560 705"/><path d="M700 720 Q1000 700 1300 725"/><path d="M200 780 Q600 755 1000 790"/>
  </g>`

const gizaSphinx = `
  <path d="M40 900 V820 L130 815 L150 790 Q140 760 160 700 Q150 640 190 600 Q230 570 270 590 Q300 610 296 660
    L292 700 Q330 715 360 720 L640 728 Q700 735 720 770 Q740 820 735 900 Z" fill="#b98a55"/>
  <path d="M190 600 Q230 570 270 590 Q300 610 296 660 L260 700 Q240 660 220 650 Q200 640 190 600Z" fill="#e3bd86"/>
  <path d="M160 700 Q150 640 190 600 L205 640 Q190 680 196 720 Z" fill="#9c7247"/>
  <path d="M0 900 V850 Q300 820 700 860 T1600 850 V900Z" fill="#a9794a"/>`

const camels = `
  <g fill="#3a2a22" opacity=".85" transform="translate(0 0)">
    ${[0, 70, 140, 210].map((x) => `
      <g transform="translate(${x} 0)">
        <path d="M600 600 q8-18 22-14 q6-14 16 0 q10-4 14 6 l8-10 q6 2 4 8 l-8 10 v24 h-4 v-20 h-30 v20 h-4z"/>
      </g>`).join('')}
    <path d="M880 604 q4-10 8 0 v22 h-3 v-12 h-2 v12 h-3z"/>
  </g>`

export function gizaScene(): string {
  return `
  <div class="scene" aria-hidden="true">
    <div class="layer l-sky">
      <svg class="stand-in" ${VB}>${gizaSky}</svg>
      <img src="/img/giza-sky.png" alt="" decoding="async" loading="lazy" data-slot="giza-sky.png">
      <div class="sky-night"></div>
    </div>
    ${layer('l-pyr', 'giza-pyramids.png', gizaPyramids)}
    ${layer('l-camels', 'giza-camels.png', camels)}
    ${layer('l-sphinx', 'giza-sphinx.png', gizaSphinx)}
    <div class="kasumi k1"></div><div class="kasumi k2"></div>
    <div class="dust"></div>
  </div>`
}

/* ---------- Nile ---------- */
const nileCity = `
  <defs>
    <linearGradient id="ns" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0f1c33"/><stop offset=".5" stop-color="#3b3d5c"/>
      <stop offset=".7" stop-color="#c98a6c"/><stop offset=".7" stop-color="#1a2a45"/><stop offset="1" stop-color="#0e1a2e"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#ns)"/>
  <path d="M1180 120 a26 26 0 1 0 22 40 a20 20 0 1 1 -22 -40z" fill="#f2e6cc" opacity=".9"/>
  <g fill="#182238">
    <path d="M0 630 V560 Q120 520 260 540 L300 630Z"/>
    <path d="M90 548 a46 40 0 0 1 92 0z"/><rect x="60" y="440" width="6" height="110"/><path d="M58 440 L63 410 L68 440Z"/>
    <rect x="200" y="450" width="6" height="100"/><path d="M198 450 L203 420 L208 450Z"/>
    <path d="M300 630 V590 H360 V570 H420 V600 H470 V560 H540 V610 H600 V585 H680 V600 H760 V575 H840 V605 H930 V570 H1000 V630Z"/>
    <path d="M1000 630 V585 H1060 V560 H1110 V630Z"/><path d="M1180 630 V595 H1260 V575 H1340 V600 H1430 V580 H1520 V600 H1600 V630Z"/>
    <path d="M1124 630 L1130 230 H1146 L1152 630Z"/>
    <path d="M1112 230 Q1138 190 1164 230 L1160 250 H1116Z"/><rect x="1136" y="150" width="4" height="50"/>
  </g>
  <g fill="#f3c980" class="windows">
    ${Array.from({ length: 46 }, (_, i) => {
      const x = 320 + ((i * 97) % 1250), y = 580 + ((i * 31) % 40)
      return x > 1110 && x < 1170 ? '' : `<rect x="${x}" y="${y}" width="4" height="5" style="--d:${(i % 7) * 0.6}s"/>`
    }).join('')}
  </g>
  <circle cx="1138" cy="238" r="5" fill="#ffcf7a" class="tower-light"/>`

const felucca = `
  <g transform="translate(560 520)">
    <path d="M60 140 Q150 160 260 140 L245 165 Q150 178 75 165Z" fill="#20314d"/>
    <path d="M150 140 L140 -30 L40 130 Q100 120 150 140Z" fill="#efe4cf"/>
    <path d="M152 140 L146 10 L230 128Z" fill="#d9ccb5"/>
    <rect x="148" y="-30" width="3" height="172" fill="#20314d"/>
  </g>`

export function nileScene(): string {
  return `
  <div class="scene" aria-hidden="true">
    ${layer('l-city', 'nile-city.png', nileCity)}
    <svg class="water" viewBox="0 0 1600 270" preserveAspectRatio="none">
      ${[20, 60, 105, 160, 225].map((y, i) => `
        <path class="wave w${i}" d="M0 ${y} ${Array.from({ length: 34 }, (_, k) => `q25 ${k % 2 ? 6 : -6} 50 0`).join(' ')}"
          fill="none" stroke="#e9d6b0" stroke-opacity="${0.12 + i * 0.05}" stroke-width="${1 + i * 0.4}"/>`).join('')}
    </svg>
    ${layer('l-boat', 'nile-felucca.png', felucca)}
  </div>`
}
