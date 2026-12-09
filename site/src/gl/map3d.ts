// 3D relief map of Egypt: a lit diorama the camera flies across as you scroll.
import * as THREE from 'three'
import { BORDER, NILE, ROSETTA, DAMIETTA, NASSER, PLACES, proj, W, H, type P } from '../map'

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

// A landmark that rises over the place when the camera arrives: a transparent cutout if one exists,
// otherwise the photo in a gilded arch frame.
function landmarkTexture(src: string, cutout: boolean, onReady: () => void) {
  const W2 = 512, H2 = 680, c = document.createElement('canvas'); c.width = W2; c.height = H2
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
  const im = new Image()
  im.onload = () => {
    const g = c.getContext('2d')!
    if (cutout) {
      const k = Math.min(W2 / im.width, H2 / im.height)
      g.drawImage(im, (W2 - im.width * k) / 2, H2 - im.height * k, im.width * k, im.height * k)
    } else {
      const m = 14, r = (W2 - 2 * m) / 2
      const arch = (inset: number) => { g.beginPath(); g.moveTo(m + inset, H2 - m - inset); g.lineTo(m + inset, m + r); g.arc(W2 / 2, m + r, r - inset, Math.PI, 0); g.lineTo(W2 - m - inset, H2 - m - inset); g.closePath() }
      g.save(); g.shadowColor = 'rgba(243,217,160,.55)'; g.shadowBlur = 18; arch(0); g.fillStyle = '#d9b26a'; g.fill(); g.restore()
      g.save(); arch(5); g.clip()
      const k = Math.max(W2 / im.width, H2 / im.height)
      g.drawImage(im, (W2 - im.width * k) / 2, (H2 - im.height * k) / 2, im.width * k, im.height * k)
      const gr = g.createLinearGradient(0, H2 * 0.6, 0, H2); gr.addColorStop(0, 'rgba(6,19,23,0)'); gr.addColorStop(1, 'rgba(6,19,23,.55)')
      g.fillStyle = gr; g.fillRect(0, 0, W2, H2); g.restore()
      arch(11); g.strokeStyle = 'rgba(255,240,210,.7)'; g.lineWidth = 1.5; g.stroke()
    }
    tex.needsUpdate = true; onReady()
  }
  im.src = src
  return tex
}

export function createMap(canvas: HTMLCanvasElement, labels: HTMLElement, steps: Step[], mobile: boolean, cutouts: Record<string, string> = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const scene = new THREE.Scene()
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
    uniforms: { uMask: { value: mask }, uLight: { value: light }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vPos;
      void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.); vPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */ `uniform sampler2D uMask; uniform vec3 uLight; varying vec2 vUv; varying vec3 vPos;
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
        gl_FragColor = vec4(col * (.92 + .08 * rim), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const landSide = new THREE.MeshStandardMaterial({ color: '#3a2716', roughness: 0.9, metalness: 0.1 })
  const land = new THREE.Mesh(geo, [landTop, landSide])
  scene.add(land)
  scene.add(new THREE.HemisphereLight('#ffe9c8', '#0b2328', 1.4))
  const dir = new THREE.DirectionalLight('#ffd9a0', 2.2); dir.position.copy(light).multiplyScalar(50); scene.add(dir)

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
  type Pin = { id: string; g: THREE.Group; ring: THREE.Mesh; spr: THREE.Sprite; beam: THREE.Mesh; mat: THREE.ShaderMaterial; el: HTMLElement; pos: THREE.Vector3; on: number; card: THREE.Sprite | null; lift: number }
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
    let card: THREE.Sprite | null = null
    if (pl.img) {
      const cut = cutouts[pl.id]
      const sm = new THREE.SpriteMaterial({ map: landmarkTexture(cut ?? `img/p/${pl.img}-s.webp`, !!cut, () => {}), transparent: true, depthWrite: false, toneMapped: false, opacity: 0 })
      card = new THREE.Sprite(sm); card.center.set(0.5, 0); card.scale.set(0.001, 0.001, 1); card.position.y = 0.5; card.renderOrder = 5
      g.add(card)
    }
    scene.add(g)
    const el = document.createElement('div'); el.className = 'm3-label'; el.dataset.id = pl.id
    el.innerHTML = `<b>${pl.ja}</b><span>${pl.en}</span>`
    labels.appendChild(el)
    return { id: pl.id, g, ring, spr, beam, mat, el, pos, on: 0, card, lift: 0 }
  })

  // ---- camera rig
  const target = new THREE.Vector3(), camPos = new THREE.Vector3()
  const focus = (id: string | null) => (id ? pins.find((p) => p.id === id)!.pos.clone().setY(0) : new THREE.Vector3(0, 0, 1.5))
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
    if (mobile || w < 821) { camera.aspect = w / (h * 1.5); camera.setViewOffset(w, h * 1.5, 0, h * 0.5, w, h) }
    else { camera.aspect = (w * 1.36) / h; camera.setViewOffset(w * 1.36, h, w * 0.36, 0, w, h) }
    camera.updateProjectionMatrix()
  }
  const v = new THREE.Vector3()
  function frame() {
    const t = clock.getElapsedTime()
    smoothP += (progress - smoothP) * 0.2
    rig(smoothP)
    ;(sea.material as THREE.ShaderMaterial).uniforms.uTime.value = t
    nileMat.uniforms.uTime.value = t
    for (const p of pins) {
      const want = p.id === active ? 1 : active ? 0.25 : 0.7
      p.on += (want - p.on) * 0.1
      const k = (t * 0.8 + p.pos.x * 0.1) % 1
      p.ring.scale.setScalar(1 + k * (1.5 + p.on * 2)); (p.ring.material as THREE.MeshBasicMaterial).opacity = (1 - k) * (0.4 + p.on * 0.6)
      p.beam.scale.y = 0.6 + p.on * 0.9; p.mat.uniforms.uO.value = 0.3 + p.on * 0.9
      p.spr.position.y = 2.4 * (0.6 + p.on * 0.9); p.spr.scale.setScalar(0.9 + p.on * 1.4)
      const lw = p.id === active && p.card ? 1 : 0
      p.lift += (lw - p.lift) * 0.12
      if (p.card) {
        const e = 1 - Math.pow(1 - p.lift, 3), H3 = 6.4
        p.card.scale.set(H3 * 0.753 * e + 0.001, H3 * e + 0.001, 1)
        p.card.position.y = 0.5 + (1 - e) * -1
        ;(p.card.material as THREE.SpriteMaterial).opacity = Math.min(1, p.lift * 1.4)
        p.card.visible = p.lift > 0.01
      }
      const top = p.card ? Math.max(p.spr.position.y + 0.3, 0.5 + 6.6 * (1 - Math.pow(1 - p.lift, 3))) : p.spr.position.y + 0.3
      v.copy(p.pos).setY(top).project(camera)
      const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h
      p.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      p.el.style.opacity = v.z < 1 ? String(Math.min(1, 0.35 + p.on)) : '0'
      p.el.classList.toggle('on', p.id === active)
    }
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
