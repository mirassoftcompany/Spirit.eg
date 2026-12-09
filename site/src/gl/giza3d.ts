// Giza plateau in 3D: the sun sets and night falls as you scroll.
import * as THREE from 'three'
import { fbm, smooth } from './noise'

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
function keyed(keys: [number, number][], p: number) {
  for (let i = 0; i < keys.length - 1; i++) {
    const [p0, v0] = keys[i], [p1, v1] = keys[i + 1]
    if (p <= p1) return lerp(v0, v1, smooth(p0, p1, p))
  }
  return keys[keys.length - 1][1]
}

function pyramidGeo(base: number, height: number) {
  const s = base / 2
  const A = [0, height, 0], c = [[-s, 0, s], [s, 0, s], [s, 0, -s], [-s, 0, -s]]
  const pos: number[] = [], uv: number[] = []
  for (let i = 0; i < 4; i++) {
    const b0 = c[i], b1 = c[(i + 1) % 4]
    pos.push(...b0, ...b1, ...A); uv.push(0, 0, 1, 0, 0.5, 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

function stoneTexture(casing: number, seed: number) {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N
  const g = c.getContext('2d')!
  let s = seed
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  g.fillStyle = '#b8935f'; g.fillRect(0, 0, N, N)
  const rows = 150, rh = N / rows
  for (let i = 0; i < rows; i++) {
    const y = N - (i + 1) * rh
    let x = -r() * 20
    while (x < N) {
      const w = 8 + r() * 22, l = 58 + r() * 14, sat = 30 + r() * 12, hue = 30 + r() * 8
      g.fillStyle = `hsl(${hue} ${sat}% ${l}%)`; g.fillRect(x, y, w - 1.2, rh - 1.2)
      x += w
    }
    g.fillStyle = 'rgba(40,25,10,.55)'; g.fillRect(0, y + rh - 1.3, N, 1.3)
  }
  for (let i = 0; i < 26000; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,240,215,.10)' : 'rgba(50,30,12,.14)'; g.fillRect(r() * N, r() * N, 1 + r() * 2, 1 + r() * 2) }
  const grd = g.createLinearGradient(0, N, 0, 0)
  grd.addColorStop(0, 'rgba(120,80,40,.35)'); grd.addColorStop(0.35, 'rgba(120,80,40,0)'); g.fillStyle = grd; g.fillRect(0, 0, N, N)
  if (casing > 0) {
    const ch = N * casing
    g.fillStyle = '#d8c39b'; g.fillRect(0, 0, N, ch)
    for (let i = 0; i < 3000; i++) { g.fillStyle = 'rgba(90,70,40,.12)'; g.fillRect(r() * N, r() * ch, 2, 1) }
    const e = g.createLinearGradient(0, ch - 18, 0, ch + 6); e.addColorStop(0, 'rgba(216,195,155,1)'); e.addColorStop(1, 'rgba(216,195,155,0)')
    g.fillStyle = e; g.fillRect(0, ch - 18, N, 24)
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}

function grainTexture() {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N
  const g = c.getContext('2d')!
  g.fillStyle = '#808080'; g.fillRect(0, 0, N, N)
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * N, y = Math.random() * N, v = Math.random() > 0.5 ? 255 : 0
    g.fillStyle = `rgba(${v},${v},${v},.18)`
    for (const dx of [0, -N, N]) for (const dy of [0, -N, N]) g.fillRect(x + dx, y + dy, 1.5, 1.5)
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(220, 220)
  return t
}

export function createGiza(canvas: HTMLCanvasElement, mobile: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.4 : 1.75))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.shadowMap.enabled = !mobile
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 4000)
  const t0 = performance.now()
  const clock = { getElapsedTime: () => (performance.now() - t0) / 1000 }
  scene.fog = new THREE.Fog('#f0c48a', 160, 1100)

  // ---- sky dome
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: { value: new THREE.Vector3() }, uDay: { value: 1 }, uNight: { value: 0 }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */ `uniform vec3 uSun; uniform float uDay, uNight, uTime; varying vec3 vDir;
      float hash3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      void main(){
        vec3 d = normalize(vDir); float y = max(d.y, 0.);
        float hz = pow(1. - y, 3.5), hz2 = pow(1. - y, 9.);
        vec3 dayC = mix(vec3(.18, .40, .72), vec3(.92, .84, .70), hz);
        vec3 setC = mix(vec3(.13, .12, .32), mix(vec3(.80, .33, .45), vec3(1., .52, .24), hz2), hz);
        vec3 nightC = mix(vec3(.008, .014, .045), vec3(.06, .07, .17), hz);
        vec3 col = mix(setC, dayC, uDay); col = mix(col, nightC, uNight);
        float sa = max(dot(d, uSun), 0.);
        float vis = 1. - uNight;
        col += vec3(1., .55, .25) * pow(sa, 6.) * .55 * vis + vec3(1., .82, .55) * pow(sa, 60.) * .9 * vis;
        col += vec3(1., .78, .5) * smoothstep(.99935, .9997, sa) * 2.2 * vis;
        vec3 sd = d * 260.; vec3 cell = floor(sd); float h = hash3(cell);
        float star = step(.988, h) * smoothstep(.45, .0, length(fract(sd) - .5));
        star *= .55 + .45 * sin(uTime * 1.7 + h * 80.);
        float band = exp(-pow(dot(d, normalize(vec3(.3, .55, -.78))) * 3.2, 2.));
        col += vec3(.75, .82, 1.) * star * uNight * smoothstep(.0, .2, d.y) * (1. + band);
        col += vec3(.20, .22, .38) * band * uNight * .25 * smoothstep(.0, .3, d.y);
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }))
  scene.add(sky)

  // ---- desert terrain
  const CX = -22, CZ = 36
  const tg = new THREE.PlaneGeometry(1800, 1800, mobile ? 140 : 220, mobile ? 140 : 220).rotateX(-Math.PI / 2)
  const tp = tg.attributes.position
  const cols = new Float32Array(tp.count * 3)
  const sandA = new THREE.Color('#e9bd7c'), sandB = new THREE.Color('#9c6a3a'), tmp = new THREE.Color()
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i), z = tp.getZ(i)
    const r = Math.hypot(x - CX, z - CZ)
    const dunes = (fbm(x * 0.006, z * 0.006, 5) - 0.35) * 46 + Math.abs(Math.sin(x * 0.02 + fbm(x * 0.01, z * 0.01) * 6)) * 3
    const plateau = (fbm(x * 0.03, z * 0.03, 3) - 0.5) * 1.6
    let y = lerp(plateau, Math.max(dunes, -2), smooth(110, 320, r))
    y -= smooth(70, 220, x) * 4
    tp.setY(i, y)
    tmp.copy(sandB).lerp(sandA, fbm(x * 0.012 + 9, z * 0.012, 4)); cols.set([tmp.r, tmp.g, tmp.b], i * 3)
  }
  tg.setAttribute('color', new THREE.BufferAttribute(cols, 3))
  tg.computeVertexNormals()
  const grain = grainTexture()
  const terrain = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, bumpMap: grain, bumpScale: 1.2 }))
  terrain.receiveShadow = true
  scene.add(terrain)

  // ---- the pyramids (base and height in tens of metres)
  const pyr = (base: number, h: number, x: number, z: number, y: number, casing: number, seed: number) => {
    const m = new THREE.Mesh(pyramidGeo(base, h), new THREE.MeshStandardMaterial({ map: stoneTexture(casing, seed), roughness: 0.92, bumpScale: 1.5 }))
    ;(m.material as THREE.MeshStandardMaterial).bumpMap = (m.material as THREE.MeshStandardMaterial).map
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true
    scene.add(m); return m
  }
  const khufu = pyr(23, 13.9, 0, 0, -0.3, 0, 7)
  const khafre = pyr(21.5, 13.6, -33, 33, 0.7, 0.18, 11)
  const menkaure = pyr(10.3, 6.5, -56, 72, 0.2, 0, 19)
  ;[[-49, 86], [-56, 86], [-63, 86]].forEach(([x, z], i) => pyr(4.4, 2.8, x, z, 0, 0, 31 + i))
  ;[[17, -7], [17, 1], [17, 9]].forEach(([x, z], i) => pyr(4.6, 3, x, z, -0.4, 0, 41 + i))

  // ---- lights
  const hemi = new THREE.HemisphereLight('#ffe2b8', '#5a3d22', 1)
  const sun = new THREE.DirectionalLight('#fff0d8', 3)
  sun.castShadow = !mobile
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 10, far: 900 })
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.6
  sun.target.position.set(CX, 0, CZ)
  const moon = new THREE.DirectionalLight('#9fb4ff', 0)
  moon.position.set(200, 160, 120)
  scene.add(hemi, sun, sun.target, moon)
  const show: THREE.SpotLight[] = []
  ;([[khufu, '#ffb469', 34, 26], [khafre, '#ff9a5c', 30, 30], [menkaure, '#c9a2ff', 22, 24]] as const).forEach(([p, col, dx, dz]) => {
    const s = new THREE.SpotLight(col, 0, 70, 0.3, 0.5, 0)
    s.position.set(p.position.x + dx, 0.6, p.position.z + dz)
    s.target.position.set(p.position.x, 5, p.position.z)
    scene.add(s, s.target); show.push(s)
  })

  // ---- camera path
  const P = (a: number[]) => new THREE.Vector3(...a)
  const posKeys = new THREE.CatmullRomCurve3([P([130, 50, 152]), P([88, 22, 112]), P([50, 3.4, 80]), P([22, 2.6, 70]), P([115, 58, 182])])
  const tgtKeys = new THREE.CatmullRomCurve3([P([-22, 0, 34]), P([-22, 4, 34]), P([-18, 9.5, 28]), P([-30, 11, 30]), P([-25, 4, 34])])
  const sunH = new THREE.Vector2(-0.8, -0.56).normalize()
  const skyMat = sky.material as THREE.ShaderMaterial
  const fogCol = new THREE.Color(), cA = new THREE.Color(), cB = new THREE.Color()
  let progress = 0, sp = 0, mx = 0, my = 0, w = 0, h = 0

  function update(t: number) {
    sp += (progress - sp) * 0.07
    const p = sp
    const el = THREE.MathUtils.degToRad(keyed([[0, 34], [0.5, 4], [0.66, -3], [0.82, -14], [1, -24]], p))
    const sd = new THREE.Vector3(sunH.x * Math.cos(el), Math.sin(el), sunH.y * Math.cos(el)).normalize()
    const day = smooth(0.02, 0.4, Math.sin(el)), night = smooth(-0.02, -0.22, Math.sin(el))
    skyMat.uniforms.uSun.value.copy(sd); skyMat.uniforms.uDay.value = day; skyMat.uniforms.uNight.value = night; skyMat.uniforms.uTime.value = t
    sun.position.copy(sd).multiplyScalar(500).add(sun.target.position)
    sun.intensity = 3.2 * smooth(-0.05, 0.08, Math.sin(el))
    sun.color.setHSL(0.09 - (1 - day) * 0.05, 0.7, 0.62 + day * 0.25)
    hemi.intensity = 0.25 + day * 0.9 + (1 - night) * 0.25
    hemi.color.set(cA.set('#ffcfa0').lerp(cB.set('#2b3566'), night))
    moon.intensity = night * 0.55
    show.forEach((s, i) => { s.intensity = night * (i === 2 ? 8 : 11) })
    fogCol.set('#f2d3a6').lerp(cA.set('#e9845a'), 1 - day).lerp(cB.set('#0b1028'), night)
    const fog = scene.fog as THREE.Fog
    fog.color.copy(fogCol); fog.near = lerp(160, 420, day); fog.far = lerp(1000, 2600, day)
    renderer.toneMappingExposure = 1.0 + night * 0.35
    const e = p * p * (3 - 2 * p)
    camera.position.copy(posKeys.getPoint(e)); camera.position.x += mx * 3; camera.position.y += my * 1.5
    camera.lookAt(tgtKeys.getPoint(e))
  }
  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false); camera.aspect = w / h
    camera.fov = w / h < 0.8 ? 58 : 42
    camera.updateProjectionMatrix()
  }
  if (!mobile) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5 })
  let running = false
  const loop = () => { if (!running) return; update(clock.getElapsedTime()); renderer.render(scene, camera); requestAnimationFrame(loop) }
  resize(); addEventListener('resize', resize)
  return {
    setProgress(p: number) { progress = p },
    start() { if (!running) { running = true; resize(); loop() } },
    stop() { running = false },
  }
}
