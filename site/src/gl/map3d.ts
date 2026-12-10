// 3D relief map of Egypt: a lit diorama the camera flies across as you scroll.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Line2 } from 'three/examples/jsm/lines/Line2.js'
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { BORDER, NILE, ROSETTA, DAMIETTA, PLACES, proj, W, H, type P } from '../map'
import { buildLandmark, buildMini, HOVER, META, type Landmark } from './landmarks'

const S = 10 // svg units per world unit
const toW = (ll: P, y = 0) => { const [x, z] = proj(ll); return new THREE.Vector3((x - W / 2) / S, y, (z - H / 2) / S) }

const GLSL_NOISE = /* glsl */ `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y); }
float fbm(vec2 p){ float f = 0., a = .5; for (int i = 0; i < 6; i++) { f += a * vnoise(p); p *= 2.03; a *= .5; } return f; }
`

export interface Step { id: string | null; d: number; phi: number; theta: number }

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, 'rgba(255,240,205,1)'); gr.addColorStop(0.18, 'rgba(243,217,160,.75)'); gr.addColorStop(0.5, 'rgba(217,178,106,.18)'); gr.addColorStop(1, 'rgba(217,178,106,0)')
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}

// ---- real terrain: SRTM-derived elevation (sqrt-encoded in R, Egypt mask in G) and NASA Blue Marble albedo
const BASE = 0.22 // land surface at sea level
const HS = 1.5 // world units for 2700 m (about 9x vertical exaggeration)
function loadImg(src: string) {
  return new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src })
}

export async function createMap(canvas: HTMLCanvasElement, labels: HTMLElement, steps: Step[], mobile: boolean, minis: Record<string, { src: string; aspect: number; base: number }> = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.18
  pmrem.dispose()
  const BG = new THREE.Color('#061317')
  scene.background = BG
  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 600)
  const t0 = performance.now()
  const clock = { getElapsedTime: () => (performance.now() - t0) / 1000 }
  const [hImg, aImg, nImg] = await Promise.all(['height', 'albedo', 'normal'].map((f) => loadImg(`img/geo/${f}.webp`)))
  // CPU copy of the elevation so pins, rivers and walls sit on the relief
  const hc = document.createElement('canvas'); hc.width = hImg.naturalWidth; hc.height = hImg.naturalHeight
  const hctx = hc.getContext('2d', { willReadFrequently: true })!; hctx.drawImage(hImg, 0, 0)
  const hd = hctx.getImageData(0, 0, hc.width, hc.height).data, HW = hc.width, HH = hc.height
  const elev = (wx: number, wz: number) => {
    const fx = Math.min(HW - 1.001, Math.max(0, ((wx * S + W / 2) / W) * HW - 0.5)), fy = Math.min(HH - 1.001, Math.max(0, ((wz * S + H / 2) / H) * HH - 0.5))
    const x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0, at = (x: number, y: number) => hd[(y * HW + x) * 4] / 255
    const r = (at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx) * (1 - ty) + (at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx) * ty
    return BASE + r * r * HS
  }
  const onLand = (ll: P, lift: number) => { const v = toW(ll); v.y = elev(v.x, v.z) + lift; return v }
  const hTex = new THREE.Texture(hImg); hTex.colorSpace = THREE.NoColorSpace; hTex.generateMipmaps = false; hTex.minFilter = hTex.magFilter = THREE.LinearFilter; hTex.needsUpdate = true
  const aTex = new THREE.Texture(aImg); aTex.colorSpace = THREE.SRGBColorSpace; aTex.anisotropy = renderer.capabilities.getMaxAnisotropy(); aTex.needsUpdate = true
  // normal map (x, z) and ambient occlusion baked offline from the float elevation
  const nTex = new THREE.Texture(nImg); nTex.colorSpace = THREE.NoColorSpace; nTex.anisotropy = aTex.anisotropy; nTex.needsUpdate = true

  // ---- land: a finely tessellated sheet displaced by the real elevation, clipped to Egypt's border
  const SEG = mobile ? 300 : 560
  const geo = new THREE.PlaneGeometry(W / S, H / S, SEG, Math.round((SEG * H) / W)).rotateX(-Math.PI / 2)
  const sun = new THREE.Vector3(-0.62, 0.52, 0.58).normalize()
  const landTop = new THREE.ShaderMaterial({
    uniforms: {
      uH: { value: hTex }, uA: { value: aTex }, uN: { value: nTex }, uSun: { value: sun }, uFocus: { value: new THREE.Vector2() }, uDim: { value: 0 },
      uTx: { value: new THREE.Vector2(1 / HW, 1 / HH) }, uWorld: { value: new THREE.Vector2(W / S, H / S) }, uBase: { value: BASE }, uHS: { value: HS },
    },
    vertexShader: /* glsl */ `uniform sampler2D uH; uniform float uBase, uHS; varying vec2 vUv; varying vec3 vPos;
      void main(){ vUv = uv; float r = texture2D(uH, uv).r; vec3 p = position; p.y = uBase + r * r * uHS;
        vec4 wp = modelMatrix * vec4(p, 1.); vPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */ `uniform sampler2D uH, uA, uN; uniform vec3 uSun; uniform vec2 uFocus; uniform float uDim; varying vec2 vUv; varying vec3 vPos;
      void main(){
        if (texture2D(uH, vUv).g < .5) discard;
        vec3 nm = texture2D(uN, vUv).rgb; vec2 nxz = nm.rg * 2. - 1.;
        // from far away the relief is drawn steeper so it still reads at overview scale
        float far = smoothstep(22., 75., distance(cameraPosition, vPos));
        vec3 n = normalize(vec3(nxz.x * mix(1.3, 3.2, far), sqrt(max(0., 1. - dot(nxz, nxz))), nxz.y * mix(1.3, 3.2, far)));
        float cav = clamp((nm.b - .32) / .64, 0., 1.);
        cav = clamp(.5 + (cav - .5) * mix(1., 1.7, far), 0., 1.);
        vec3 alb = texture2D(uA, vUv).rgb;
        float dif = max(dot(n, uSun), 0.);
        vec3 V = normalize(cameraPosition - vPos);
        vec3 sky = mix(vec3(.30, .24, .20), vec3(.62, .70, .80), n.y * .5 + .5);
        vec3 col = alb * (vec3(1.7, 1.42, 1.1) * dif + sky * mix(.42, .3, far)) * mix(.62, 1.16, cav);
        // water (Lake Nasser, the Nile, the delta lakes): dark, cool pixels get a sky sheen
        float wet = smoothstep(.10, .02, max(alb.r, alb.g)) * step(alb.r, alb.b + .02);
        vec3 R = reflect(-uSun, vec3(0., 1., 0.));
        col = mix(col, vec3(.04, .12, .16) + vec3(1., .85, .6) * pow(max(dot(R, V), 0.), 80.) * 1.4 + vec3(.1, .18, .22) * (1. - V.y), wet);
        // soft warm haze with distance from the camera
        col = mix(col, vec3(.55, .42, .30), smoothstep(60., 160., distance(cameraPosition, vPos)) * .12);
        col *= 1. - uDim * .62 * smoothstep(3., 9., distance(vPos.xz, uFocus));
        col = mix(col, vec3(dot(col, vec3(.33))), uDim * .35 * smoothstep(2.6, 7., distance(vPos.xz, uFocus)));
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  scene.add(new THREE.Mesh(geo, landTop))
  // the cut edge of the diorama: a thick slab of layered rock on a dark lacquered base with a gold inlay
  const FLOOR = -0.9
  const ring = BORDER.map((ll) => toW(ll))
  let area = 0
  ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; area += p.x * q.z - q.x * p.z })
  const sgn = area > 0 ? -1 : 1
  const wp: number[] = [], wn: number[] = []
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length]
    const dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * sgn, nz = (dx / l) * sgn
    const pt = elev(p.x, p.z) + 0.01, qt = elev(q.x, q.z) + 0.01
    wp.push(p.x, pt, p.z, p.x, FLOOR, p.z, q.x, qt, q.z, q.x, qt, q.z, p.x, FLOOR, p.z, q.x, FLOOR, q.z)
    for (let k = 0; k < 6; k++) wn.push(nx, 0, nz)
  })
  const wall = new THREE.BufferGeometry()
  wall.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wall.setAttribute('normal', new THREE.Float32BufferAttribute(wn, 3))
  scene.add(new THREE.Mesh(wall, new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uSun: { value: sun } },
    vertexShader: /* glsl */ `varying vec3 vPos; varying vec3 vN; void main(){ vN = normal; vec4 wp = modelMatrix * vec4(position, 1.); vPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */ `uniform vec3 uSun; varying vec3 vPos; varying vec3 vN;
      ${GLSL_NOISE}
      void main(){
        float y = vPos.y; vec3 n = normalize(gl_FrontFacing ? vN : -vN);
        float w = fbm(vec2((vPos.x + vPos.z) * 1.4, y * 3.));
        float band = fract(y * 4.5 + w * 1.4);
        vec3 rock = mix(vec3(.34, .22, .13), vec3(.58, .42, .26), smoothstep(.15, .85, band));
        rock = mix(rock, vec3(.24, .15, .09), smoothstep(-.2, -1.2, y) * .6); // deeper strata are darker
        float lit = .38 + .9 * max(dot(n, uSun), 0.) + .12 * n.z;
        vec3 col = rock * lit;
        // lacquered base and gold inlay along the bottom
        float base = step(y, ${(FLOOR + 0.14).toFixed(2)});
        col = mix(col, vec3(.035, .05, .055) * (.7 + .6 * max(dot(n, uSun), 0.)), base);
        col += vec3(1., .82, .5) * smoothstep(.03, .0, abs(y - ${(FLOOR + 0.14).toFixed(2)})) * .9;
        col *= .75 + .25 * smoothstep(.0, .12, BASE_TOP - y);
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`.replace('BASE_TOP', '10.'),
  })))
  scene.add(new THREE.HemisphereLight('#ffe9c8', '#2a1a12', 0.75))
  const key = new THREE.Vector3(-0.78, 0.5, 0.38).normalize()
  const dir = new THREE.DirectionalLight('#ffd29a', 3.4); dir.position.copy(key).multiplyScalar(50); scene.add(dir, dir.target)
  dir.castShadow = true
  dir.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048)
  Object.assign(dir.shadow.camera, { left: -4.5, right: 4.5, top: 6, bottom: -4.5, near: 1, far: 60 })
  dir.shadow.bias = -0.0006; dir.shadow.normalBias = 0.02
  const rim = new THREE.DirectionalLight('#9fe3ff', 0.9); rim.position.set(30, 25, -40); scene.add(rim)

  // ---- sea with gold survey grid
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uBg: { value: BG } },
    vertexShader: /* glsl */ `varying vec3 vPos; void main(){ vec4 wp = modelMatrix * vec4(position, 1.); vPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */ `uniform float uTime; uniform vec3 uBg; varying vec3 vPos;
      ${GLSL_NOISE}
      void main(){
        vec2 p = vPos.xz; float r = length(p);
        float w = vnoise(p * .35 + vec2(uTime * .05, uTime * .03)) * .55 + vnoise(p * 1.4 - uTime * .07) * .45;
        vec3 col = mix(vec3(.02, .08, .095), vec3(.05, .22, .235), w * .7);
        vec2 g = abs(fract(p / 4.) - .5); float ln = smoothstep(.485, .5, max(g.x, g.y));
        col += vec3(.85, .68, .4) * ln * .07;
        col += vec3(1., .88, .65) * pow(vnoise(p * 3. + uTime * .4), 40.) * .6;
        col = mix(col, uBg, smoothstep(26., 95., r));
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }`,
  }))
  sea.position.y = FLOOR - 0.06
  scene.add(sea)

  // ---- gold neon border: a pixel-width line draped on the relief, so it reads all the way round at any distance
  const ringW = BORDER.map((ll) => toW(ll)); ringW.push(ringW[0])
  const bp: number[] = []
  for (let i = 0; i < ringW.length - 1; i++) {
    const p = ringW[i], q = ringW[i + 1], n = Math.max(1, Math.ceil(p.distanceTo(q) / 0.08))
    for (let k = 0; k < n; k++) { const x = p.x + (q.x - p.x) * (k / n), z = p.z + (q.z - p.z) * (k / n); bp.push(x, elev(x, z) + 0.05, z) }
  }
  bp.push(bp[0], bp[1], bp[2])
  const lineMats: LineMaterial[] = []
  const neon = (width: number, color: string, opacity: number, additive: boolean) => {
    const g = new LineGeometry(); g.setPositions(bp)
    const m = new LineMaterial({ color, linewidth: width, transparent: opacity < 1, opacity, depthWrite: !additive, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false })
    lineMats.push(m); const l = new Line2(g, m); l.computeLineDistances(); scene.add(l)
  }
  neon(mobile ? 5 : 7, '#c9963f', 0.16, true)
  neon(mobile ? 1.1 : 1.6, '#f6dca2', 0.95, false)

  // ---- the Nile: flowing light
  const nileMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } }, toneMapped: false,
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */ `uniform float uTime; varying vec2 vUv;
      void main(){ float f = fract(vUv.x * 16. - uTime * .3); float pulse = smoothstep(0., .12, f) * smoothstep(.4, .12, f);
        gl_FragColor = vec4(vec3(.22, .82, .76) + pulse * vec3(.75, .95, .9), 1.); }`,
  })
  const nileCurve = new THREE.CatmullRomCurve3(NILE.map((ll) => onLand(ll, 0.03)))
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(nileCurve, 900, 0.032, 6), nileMat))
  for (const br of [ROSETTA, DAMIETTA]) scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(br.map((ll) => onLand(ll, 0.03))), 200, 0.026, 6), nileMat))
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(nileCurve, 900, 0.2, 8), new THREE.MeshBasicMaterial({ color: '#3fd6c6', transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false })))

  // ---- pins: beam, beacon, pulse ring
  const glow = glowTexture()
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uO: { value: 1 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */ `uniform float uO; varying vec2 vUv; void main(){ gl_FragColor = vec4(vec3(1., .85, .55), (1. - vUv.y) * .85 * uO); }`,
  })
  type Pin = { id: string; g: THREE.Group; ring: THREE.Mesh; spr: THREE.Sprite; beam: THREE.Mesh; mat: THREE.ShaderMaterial; el: HTMLElement; pos: THREE.Vector3; on: number; model: Landmark | null; lift: number; face: number }
  const pins: Pin[] = PLACES.map((pl) => {
    const pos = onLand(pl.ll, 0.04)
    const g = new THREE.Group(); g.position.copy(pos)
    const mat = beamMat.clone()
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 8, 1, true).translate(0, 1.2, 0), mat)
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }))
    spr.position.y = 2.4; spr.scale.setScalar(1.4)
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#f3d9a0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }))
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff3d6', toneMapped: false }))
    dot.position.y = 0.01
    g.add(beam, spr, ring, dot)
    scene.add(g)
    const el = document.createElement('div'); el.className = 'm3-label'; el.dataset.id = pl.id
    el.innerHTML = `<b>${pl.ja}</b><span>${pl.en}</span>`
    labels.appendChild(el)
    const st = steps.find((x) => x.id === pl.id)
    return { id: pl.id, g, ring, spr, beam, mat, el, pos, on: 0, model: null, lift: 0, face: THREE.MathUtils.degToRad(st ? st.theta : 0) }
  })

  // ---- 3D miniatures, built the first time they are needed (and the neighbours in idle time)
  const PH = 0.08 // the model stands just above the relief
  const MS = (id: string) => (minis[id] ? 1 : 1.35) // procedural miniatures are drawn a bit larger
  const MW = mobile ? 7.2 : 7 // width of a miniature render on the map
  const meta = (id: string) => (minis[id] ? { top: HOVER + MW * minis[id].aspect * (1 - minis[id].base), center: HOVER * 0.7 + MW * minis[id].aspect * (0.55 - minis[id].base) } : META[id])
  function ensure(p: Pin) {
    if (p.model || (!META[p.id] && !minis[p.id])) return
    const m = minis[p.id] ? buildMini(minis[p.id].src, MW, minis[p.id].aspect, minis[p.id].base) : buildLandmark(p.id, glow); if (!m) return
    m.group.position.copy(p.pos).setY(p.pos.y + PH); m.group.visible = false; m.group.scale.setScalar(0.001)
    scene.add(m.group); p.model = m
  }
  const idle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200))
  const order = steps.map((s) => s.id).filter(Boolean) as string[]
  function prefetch(id: string | null) {
    const i = id ? order.indexOf(id) : -1
    for (const j of [i + 1, i - 1, i + 2]) { const q = pins.find((x) => x.id === order[j]); if (q && !q.model) { idle(() => ensure(q)); } }
  }
  prefetch(null)

  // ---- camera rig
  const target = new THREE.Vector3(), camPos = new THREE.Vector3()
  const focus = (id: string | null) => (id ? ((p) => p.pos.clone().setY(p.pos.y + PH + 0.02 + (meta(id)?.center ?? 0) * MS(id)))(pins.find((p) => p.id === id)!) : new THREE.Vector3(0, 0, mobile ? -4.5 : 1.5))
  const keys = steps.map((s) => ({ ...s, t: focus(s.id) }))
  let progress = 0, smoothP = 0, active: string | null = null
  const ease = (x: number) => x * x * (3 - 2 * x)
  function rig(p: number) {
    const s = p * (keys.length - 1)
    const i = Math.min(keys.length - 2, Math.floor(s)), f = ease(Math.min(1, Math.max(0, (s - i - 0.18) / 0.64)))
    const a = keys[i], b = keys[i + 1]
    target.lerpVectors(a.t, b.t, f)
    const hop = Math.sin(Math.PI * f) * Math.min(28, a.t.distanceTo(b.t) * 0.9)
    const d = a.d + (b.d - a.d) * f + hop
    const phi = THREE.MathUtils.degToRad(a.phi + (b.phi - a.phi) * f)
    const th = THREE.MathUtils.degToRad(a.theta + (b.theta - a.theta) * f)
    camPos.set(target.x + Math.sin(phi) * Math.sin(th) * d, target.y + Math.cos(phi) * d, target.z + Math.sin(phi) * Math.cos(th) * d)
    camera.position.copy(camPos); camera.lookAt(target)
    active = f > 0.5 ? b.id : a.id
  }

  let w = 0, h = 0
  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    if (mobile || w < 821) { camera.aspect = w / (h * 1.16); camera.setViewOffset(w, h * 1.16, 0, h * 0.16, w, h) }
    else { camera.aspect = (w * 1.36) / h; camera.setViewOffset(w * 1.36, h, w * 0.36, 0, w, h) }
    camera.updateProjectionMatrix()
    for (const m of lineMats) m.resolution.set(w, h)
  }
  const v = new THREE.Vector3()
  const head = canvas.parentElement?.querySelector<HTMLElement>('.m3-head .h2') ?? null
  let last = 0
  function frame() {
    const t = clock.getElapsedTime()
    // frame-rate independent smoothing: k is the per-frame factor at 60 fps
    const dt = Math.min(0.1, last ? t - last : 1 / 60); last = t
    const kf = (f: number) => 1 - Math.pow(1 - f, dt * 60)
    smoothP += (progress - smoothP) * kf(0.2)
    rig(smoothP)
    ;(sea.material as THREE.ShaderMaterial).uniforms.uTime.value = t
    nileMat.uniforms.uTime.value = t
    const cand: { p: Pin; x: number; y: number; show: boolean; o: number }[] = []
    for (const p of pins) {
      const want = p.id === active ? 1 : active ? 0.25 : 0.7
      p.on += (want - p.on) * kf(0.1)
      const k = (t * 0.8 + p.pos.x * 0.1) % 1
      p.ring.scale.setScalar(1 + k * (1.5 + p.on * 2)); (p.ring.material as THREE.MeshBasicMaterial).opacity = (1 - k) * (0.4 + p.on * 0.6)
      p.beam.scale.y = 0.6 + p.on * 0.9; p.mat.uniforms.uO.value = 0.3 + p.on * 0.9
      p.spr.position.y = 2.4 * (0.6 + p.on * 0.9); p.spr.scale.setScalar(0.9 + p.on * 1.4)
      const want3 = p.id === active && (META[p.id] || minis[p.id]) ? 1 : 0
      if (want3 && !p.model) { ensure(p); prefetch(p.id) }
      p.lift += (want3 - p.lift) * kf(want3 ? 0.09 : 0.16); if (!want3 && p.lift < 0.04) p.lift = 0
      let top = p.spr.position.y + 0.3
      if (p.model) {
        const m = p.model, x = Math.min(1, p.lift), e = x < 1 ? 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2) : 1
        m.group.visible = p.lift > 0.01
        if (m.group.visible) {
          m.group.scale.setScalar(Math.max(0.001, e * MS(p.id)))
          m.group.position.y = p.pos.y + PH + (1 - x) * -0.6
          if (m.orient) m.orient(camera.position)
          else m.group.rotation.y = p.face + Math.sin(t * 0.25) * 0.28
          m.update?.(t)
          if (p.lift > 0.5) { dir.target.position.copy(m.group.position); dir.position.copy(m.group.position).addScaledVector(key, 30) }
        }
        top = Math.max(top, p.pos.y + PH + m.top * e * MS(p.id) + 0.4)
        p.beam.visible = p.spr.visible = p.lift < 0.3
      }
      if (active && (META[active] || minis[active]) && p.id !== active) p.beam.visible = p.spr.visible = false
      else if (!p.model) p.beam.visible = p.spr.visible = true
      v.copy(p.pos).setY(top).project(camera)
      const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h
      p.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      const show = v.z < 1 && !(active && (META[active] || minis[active]) && p.id !== active)
      cand.push({ p, x, y, show, o: Math.min(1, 0.35 + p.on) })
      p.el.classList.toggle('on', p.id === active)
    }
    // labels never sit on each other or on the section title: the active one wins, then map order
    const taken: [number, number, number, number][] = []
    const hs = head && head.parentElement ? parseFloat(head.parentElement.style.opacity || '1') : 0
    if (head && hs > 0.15) {
      const hr = head.getBoundingClientRect(), cr = canvas.getBoundingClientRect()
      taken.push([hr.left - cr.left - 8, hr.top - cr.top - 8, hr.right - cr.left + 8, hr.bottom - cr.top + 8])
    }
    cand.sort((a, b) => Number(b.p.id === active) - Number(a.p.id === active))
    for (const c of cand) {
      const lw = (c.p.el.firstElementChild as HTMLElement).offsetWidth + 10, r: [number, number, number, number] = [c.x - lw / 2, c.y - 46, c.x + lw / 2, c.y - 6]
      const hit = taken.some((t) => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1])
      const ok = c.show && !hit
      if (ok) taken.push(r)
      c.p.el.style.opacity = ok ? String(c.o) : '0'
    }
    const act = pins.find((q) => q.id === active && q.model)
    const dimTo = act ? Math.min(1, act.lift) : 0
    landTop.uniforms.uDim.value += (dimTo - landTop.uniforms.uDim.value) * kf(0.08)
    if (act) landTop.uniforms.uFocus.value.set(act.pos.x, act.pos.z)
    renderer.render(scene, camera)
  }

  let running = false
  const loop = () => { if (!running) return; frame(); requestAnimationFrame(loop) }
  resize()
  addEventListener('resize', resize)
  return {
    setProgress(p: number) { progress = p },
    get active() { return active },
    start() { if (!running) { running = true; resize(); loop() } },
    stop() { running = false },
    renderOnce: frame,
  }
}
