// 3D relief map of Egypt: a lit diorama the camera flies across as you scroll.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { BORDER, NILE, ROSETTA, DAMIETTA, NASSER, PLACES, proj, W, H, type P } from '../map'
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

function paintMask(): HTMLCanvasElement {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N
  const g = c.getContext('2d')!
  const sx = N / W, sy = N / H
  const pt = (ll: P) => { const [x, y] = proj(ll); return [x * sx, y * sy] as const }
  const line = (pts: P[], w: number, col: string, blur: number) => {
    g.save(); g.filter = `blur(${blur}px)`; g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'
    g.beginPath(); pts.forEach((p, i) => { const [x, y] = pt(p); i ? g.lineTo(x, y) : g.moveTo(x, y) }); g.stroke(); g.restore()
  }
  const blob = (ll: P, r: number, col: string, blur = 6) => {
    g.save(); g.filter = `blur(${blur}px)`; g.fillStyle = col; const [x, y] = pt(ll); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore()
  }
  g.fillStyle = '#000'; g.fillRect(0, 0, N, N)
  g.globalCompositeOperation = 'lighter'
  // G: mountains (Red Sea hills, south Sinai)
  line([[33.0, 28.3], [33.6, 27.2], [34.2, 26.0], [34.8, 24.8], [35.4, 23.6], [35.9, 22.4]], 60, 'rgb(0,200,0)', 22)
  line([[33.6, 29.2], [33.9, 28.6], [34.1, 28.3]], 44, 'rgb(0,230,0)', 14)
  line([[32.4, 22.4], [33.0, 23.0]], 30, 'rgb(0,90,0)', 18)
  // R: vegetation — Nile valley, Delta, Fayoum, oases
  line(NILE, 16, 'rgb(220,0,0)', 5)
  line(NILE, 6, 'rgb(255,0,0)', 1)
  g.save(); g.filter = 'blur(6px)'; g.fillStyle = 'rgb(235,0,0)'; g.beginPath()
  ;[[31.15, 30.2], ...ROSETTA.slice(1), [30.9, 31.5], [31.4, 31.55], ...DAMIETTA.slice(1).reverse()].forEach((p, i) => { const [x, y] = pt(p as P); i ? g.lineTo(x, y) : g.moveTo(x, y) })
  g.closePath(); g.fill(); g.restore()
  blob([30.8, 29.3], 14, 'rgb(200,0,0)')
  ;([[25.52, 29.2], [28.85, 28.35], [27.95, 27.05], [29.0, 25.5], [30.55, 25.45]] as P[]).forEach((p) => blob(p, 7, 'rgb(170,0,0)', 4))
  // B: water — Lake Nasser, the Nile itself, Lake Qarun
  g.save(); g.fillStyle = 'rgb(0,0,255)'; g.beginPath(); NASSER.forEach((p, i) => { const [x, y] = pt(p); i ? g.lineTo(x, y) : g.moveTo(x, y) }); g.closePath(); g.fill(); g.restore()
  line(NILE, 3, 'rgb(0,0,255)', 0.5)
  blob([30.6, 29.47], 4, 'rgb(0,0,255)', 1)
  return c
}

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, 'rgba(255,240,205,1)'); gr.addColorStop(0.18, 'rgba(243,217,160,.75)'); gr.addColorStop(0.5, 'rgba(217,178,106,.18)'); gr.addColorStop(1, 'rgba(217,178,106,0)')
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}

export function createMap(canvas: HTMLCanvasElement, labels: HTMLElement, steps: Step[], mobile: boolean, minis: Record<string, { src: string; aspect: number; base: number }> = {}) {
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
  const light = new THREE.Vector3(-0.55, 0.75, 0.35).normalize()

  // ---- land (extruded diorama tile)
  const shape = new THREE.Shape(BORDER.map((ll) => { const v = toW(ll); return new THREE.Vector2(v.x, v.z) }))
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.22, bevelSegments: 3, curveSegments: 2 })
  geo.rotateX(Math.PI / 2)
  {
    const pos = geo.attributes.position, uv = geo.attributes.uv
    for (let i = 0; i < pos.count; i++) {
      const sx = pos.getX(i) * S + W / 2, sz = pos.getZ(i) * S + H / 2
      uv.setXY(i, sx / W, 1 - sz / H)
    }
    uv.needsUpdate = true
  }
  const mask = new THREE.CanvasTexture(paintMask())
  const landTop = new THREE.ShaderMaterial({
    uniforms: { uMask: { value: mask }, uLight: { value: light }, uTime: { value: 0 }, uFocus: { value: new THREE.Vector2() }, uDim: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vPos;
      void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.); vPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */ `uniform sampler2D uMask; uniform vec3 uLight; uniform vec2 uFocus; uniform float uDim; varying vec2 vUv; varying vec3 vPos;
      ${GLSL_NOISE}
      float height(vec2 p, vec3 m){
        float dunes = fbm(p * .3) * .9 + abs(sin(p.x * 2.1 + p.y * .9 + fbm(p * 1.1) * 5.)) * .12;
        float mount = pow(fbm(p * 1.2 + 7.), 1.6) * 2.2 * m.g;
        return dunes + mount - m.r * .25;
      }
      void main(){
        vec3 m = texture2D(uMask, vUv).rgb;
        vec2 p = vPos.xz; float e = .04;
        float h0 = height(p, m), hx = height(p + vec2(e, 0.), m), hz = height(p + vec2(0., e), m);
        vec3 n = normalize(vec3(-(hx - h0) / e * 2.0, 1., -(hz - h0) / e * 2.0));
        float dif = clamp(dot(n, uLight), 0., 1.);
        vec3 sandA = vec3(.95, .69, .38), sandB = vec3(.72, .44, .22), rock = vec3(.36, .21, .12), green = vec3(.20, .34, .14), water = vec3(.10, .55, .62);
        vec3 col = mix(sandB, sandA, smoothstep(.25, .75, fbm(p * .18 + 3.)));
        col = mix(col, rock, smoothstep(.15, .8, m.g) * smoothstep(.25, .9, h0));
        col = mix(col, green, smoothstep(.05, .7, m.r));
        col *= .26 + 1.0 * dif;
        col = mix(col, water * (.75 + .4 * dif), smoothstep(.2, .7, m.b));
        float rim = smoothstep(.0, .02, min(min(vUv.x, 1. - vUv.x), min(vUv.y, 1. - vUv.y)));
        col *= 1. - uDim * .62 * smoothstep(3., 9., distance(vPos.xz, uFocus));
        col = mix(col, vec3(dot(col, vec3(.33))), uDim * .35 * smoothstep(2.6, 7., distance(vPos.xz, uFocus)));
        gl_FragColor = vec4(col * (.92 + .08 * rim), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const landSide = new THREE.MeshStandardMaterial({ color: '#3a2716', roughness: 0.9, metalness: 0.1 })
  const land = new THREE.Mesh(geo, [landTop, landSide])
  scene.add(land)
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
  sea.position.y = -1.6
  scene.add(sea)

  // ---- gold coastline and glow
  const borderPts = BORDER.map((ll) => toW(ll, 0.24))
  const borderCurve = new THREE.CatmullRomCurve3(borderPts, true, 'catmullrom', 0.1)
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(borderCurve, 600, 0.055, 6, true), new THREE.MeshBasicMaterial({ color: '#f3d9a0', toneMapped: false })))
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(borderCurve, 600, 0.32, 8, true), new THREE.MeshBasicMaterial({ color: '#d9b26a', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false })))

  // ---- the Nile: flowing light
  const nileMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } }, toneMapped: false,
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */ `uniform float uTime; varying vec2 vUv;
      void main(){ float f = fract(vUv.x * 16. - uTime * .3); float pulse = smoothstep(0., .12, f) * smoothstep(.4, .12, f);
        gl_FragColor = vec4(vec3(.22, .82, .76) + pulse * vec3(.75, .95, .9), 1.); }`,
  })
  const nileCurve = new THREE.CatmullRomCurve3(NILE.map((ll) => toW(ll, 0.27)))
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(nileCurve, 300, 0.075, 6), nileMat))
  for (const br of [ROSETTA, DAMIETTA]) scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(br.map((ll) => toW(ll, 0.27))), 60, 0.05, 6), nileMat))
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(nileCurve, 300, 0.4, 8), new THREE.MeshBasicMaterial({ color: '#3fd6c6', transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false })))

  // ---- pins: beam, beacon, pulse ring
  const glow = glowTexture()
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uO: { value: 1 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */ `uniform float uO; varying vec2 vUv; void main(){ gl_FragColor = vec4(vec3(1., .85, .55), (1. - vUv.y) * .85 * uO); }`,
  })
  type Pin = { id: string; g: THREE.Group; ring: THREE.Mesh; spr: THREE.Sprite; beam: THREE.Mesh; mat: THREE.ShaderMaterial; el: HTMLElement; pos: THREE.Vector3; on: number; model: Landmark | null; lift: number; face: number }
  const pins: Pin[] = PLACES.map((pl) => {
    const pos = toW(pl.ll, 0.28)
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
    if (p.model || !META[p.id]) return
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
  const focus = (id: string | null) => (id ? pins.find((p) => p.id === id)!.pos.clone().setY(PH + 0.3 + (meta(id)?.center ?? 0) * MS(id)) : new THREE.Vector3(0, 0, mobile ? -4.5 : 1.5))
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
      const want3 = p.id === active && META[p.id] ? 1 : 0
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
      if (active && META[active] && p.id !== active) p.beam.visible = p.spr.visible = false
      else if (!p.model) p.beam.visible = p.spr.visible = true
      v.copy(p.pos).setY(top).project(camera)
      const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h
      p.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      const show = v.z < 1 && !(active && META[active] && p.id !== active)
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
