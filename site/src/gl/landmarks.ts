// Hand-built 3D miniatures that rise over each place on the map: a stone plinth with a gold rim and a
// modelled landmark on it (pyramids, chalk mushrooms, balloons over a temple, a felucca off Philae,
// the colossi of Abu Simbel, a Red Sea reef, Mount Sinai). Geometry is procedural, textures are painted
// on canvas once, so nothing extra is downloaded.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export interface Landmark { group: THREE.Group; top: number; center: number; update?: (t: number) => void; orient?: (cam: THREE.Vector3) => void }

export const PLINTH_R = 2.6

// ---------- tiny deterministic noise (JS side, for displacing geometry and painting textures)
let seed = 7
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
const h3 = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s) }
function n3(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z)
  const xf = x - xi, yf = y - yi, zf = z - zi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf)
  const l = (a: number, b: number, t: number) => a + (b - a) * t
  const c = (i: number, j: number, k: number) => h3(xi + i, yi + j, zi + k)
  return l(l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v), l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v), w)
}
const fbm3 = (x: number, y: number, z: number, o = 4) => { let f = 0, a = 0.5; for (let i = 0; i < o; i++) { f += a * n3(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5 } return f }

function lumpy(geo: THREE.BufferGeometry, amp: number, freq: number, off = 0) {
  geo.computeVertexNormals()
  const p = geo.attributes.position, n = geo.attributes.normal
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const d = (fbm3(x * freq + off, y * freq, z * freq) - 0.5) * 2 * amp
    p.setXYZ(i, x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d)
  }
  geo.computeVertexNormals()
  return geo
}

// ---------- painted textures
type RGB = [number, number, number]
function paint(w: number, h: number, fn: (x: number, y: number) => RGB, srgb = true, rep: [number, number] = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d')!, img = g.createImageData(w, h), d = img.data
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [r, gg, b] = fn(x, y), i = (y * w + x) * 4
    d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255
  }
  g.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 4
  return t
}
const cl = (v: number) => Math.max(0, Math.min(255, v))
const mul = (c: RGB, k: number): RGB => [cl(c[0] * k), cl(c[1] * k), cl(c[2] * k)]

// stone courses: staggered blocks, dark joints, lit block tops, grain
function blocks(base: RGB, rows: number, cols: number, size = 512) {
  return paint(size, size, (x, y) => {
    const fy = (y / size) * rows, row = Math.floor(fy), ry = fy - row
    const fx = (x / size) * cols + (row % 2) * 0.5 + h3(row, 0, 1) * 0.3, col = Math.floor(fx), rx = fx - col
    let k = 0.9 + h3(row, col, 3) * 0.16
    k *= 0.86 + n3(x * 0.05, y * 0.05, 2) * 0.28
    k *= 0.94 + n3(x * 0.5, y * 0.5, 6) * 0.12
    if (ry < 0.14 || rx < 0.03) k *= 0.68
    else if (ry > 0.8) k *= 1.07
    return mul(base, k)
  }, true, [1, 1])
}
function sand(base: RGB, size = 512) {
  return paint(size, size, (x, y) => {
    const rip = Math.sin(x * 0.11 + n3(x * 0.02, y * 0.02, 5) * 9) * 0.05
    return mul(base, 0.9 + rip + n3(x * 0.3, y * 0.3, 1) * 0.1 + n3(x * 0.04, y * 0.04, 9) * 0.12)
  }, true, [2, 2])
}
function strata(base: RGB, size = 512) {
  return paint(size, size, (x, y) => {
    const band = Math.sin(y * 0.09 + n3(x * 0.01, y * 0.01, 3) * 6) * 0.07 + Math.sin(y * 0.31) * 0.03
    return mul(base, 0.88 + band + n3(x * 0.15, y * 0.15, 4) * 0.16 + (n3(x * 0.6, y * 0.6, 8) > 0.82 ? -0.15 : 0))
  }, true, [2, 1])
}
const bumps: Record<string, THREE.Texture> = {}
function grainBump(scale = 0.25, size = 256) {
  const key = scale + ':' + size
  if (bumps[key]) return bumps[key]
  return (bumps[key] = paint(size, size, (x, y) => { const v = fbm3(x * scale * 0.2, y * scale * 0.2, 1, 4) * 255; return [v, v, v] }, false, [3, 3]))
}

// ---------- helpers
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...o })
function add(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m
}
function taperBox(w: number, h: number, d: number, tx: number, tz = tx) {
  const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * (1 - tx)); p.setZ(i, p.getZ(i) * (1 - tz)) }
  g.translate(0, h / 2, 0); g.computeVertexNormals(); return g
}
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0)
function pyramidGeo(side: number, h: number) {
  const g = new THREE.ConeGeometry(side / Math.SQRT2, h, 4, 1, true).toNonIndexed()
  g.rotateY(Math.PI / 4); g.translate(0, h / 2, 0); g.computeVertexNormals(); return g
}

let fade: THREE.Texture | null = null
function fadeTex() {
  if (fade) return fade
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d')!, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  gr.addColorStop(0, '#fff'); gr.addColorStop(0.62, '#fff'); gr.addColorStop(1, '#000')
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256)
  return (fade = new THREE.CanvasTexture(c))
}
// the ground the model stands on: a soft patch with no hard edge, so the model sits on the map itself
function plinth(group: THREE.Group, top: THREE.MeshStandardMaterial) {
  top.alphaMap = fadeTex(); top.transparent = true; top.depthWrite = false
  const t = new THREE.Mesh(new THREE.CircleGeometry(PLINTH_R, 96).rotateX(-Math.PI / 2), top)
  t.receiveShadow = true; t.renderOrder = 1; group.add(t)
}

// ======================================================================= Giza
function giza(): Landmark {
  const g = new THREE.Group()
  plinth(g, std({ map: sand([196, 146, 98]), roughness: 1 }))
  const tex = blocks([170, 136, 98], 84, 26, 1024)
  const lime = std({ map: tex, bumpMap: tex, bumpScale: 1.2, roughness: 0.97 })
  const cap = std({ color: '#e6d3b0', roughness: 0.8, bumpMap: grainBump(), bumpScale: 1 })
  add(g, pyramidGeo(2.4, 1.52), lime, 0.55, 0, -0.6)
  add(g, pyramidGeo(2.15, 1.42), lime, -1.0, 0.04, 0.25)
  add(g, pyramidGeo(2.15 * 0.19, 1.42 * 0.19), cap, -1.0, 0.04 + 1.42 * 0.81 + 0.002, 0.25).scale.setScalar(1.035)
  add(g, pyramidGeo(0.95, 0.61), lime, -1.55, 0, 1.15)
  for (const [x, z, s] of [[1.6, 0.45, 0.4], [1.6, 0.92, 0.36], [1.6, 1.35, 0.32]]) add(g, pyramidGeo(s, s * 0.62), lime, x, 0, z)
  // the Sphinx, facing the viewer
  const sph = new THREE.Group(); sph.position.set(0.35, 0, 1.55); sph.scale.setScalar(1.3); g.add(sph)
  const sm = std({ color: '#c79a66', roughness: 1, bumpMap: grainBump(0.6), bumpScale: 2 })
  add(sph, box(0.2, 0.15, 0.62), sm, 0, 0, -0.05)
  add(sph, box(0.06, 0.045, 0.24), sm, -0.06, 0, 0.32); add(sph, box(0.06, 0.045, 0.24), sm, 0.06, 0, 0.32)
  add(sph, taperBox(0.15, 0.13, 0.12, 0.25, 0.1), sm, 0, 0.13, 0.17)
  add(sph, box(0.09, 0.11, 0.08), sm, 0, 0.16, 0.22)
  return { group: g, top: 1.6, center: 0.7 }
}

// ======================================================================= White Desert
function whiteDesert(): Landmark {
  const g = new THREE.Group()
  plinth(g, std({ map: sand([226, 168, 104]), roughness: 1 }))
  const chalk = std({ color: '#f1ebe0', roughness: 1, bumpMap: grainBump(0.9), bumpScale: 3 })
  // wind-carved chalk towers: tall, leaning, flat-topped, undercut at the base
  const forms: [number, number, number, number, number][] = [[0.0, -0.4, 1.0, 0.4, 1.5], [-1.3, 0.5, 0.75, 1.7, 1.1], [1.2, 0.6, 0.6, 3.1, 1.3], [0.5, -1.5, 0.55, 5.3, 0.8], [-0.6, 1.45, 0.42, 2.2, 1.0]]
  for (const [x, z, s, o, hgt] of forms) {
    const geo = new THREE.SphereGeometry(0.55, 40, 28)
    const q = geo.attributes.position
    for (let i = 0; i < q.count; i++) {
      let px = q.getX(i), py = q.getY(i), pz = q.getZ(i)
      const v = (py / 0.55 + 1) / 2 // 0 bottom .. 1 top
      const w = 0.62 + 0.38 * Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.62) // undercut waist
      const top = py > 0.3 ? 0.3 + (py - 0.3) * 0.35 : py // flattened crown
      px *= w * 1.25; pz *= w * 0.85
      px += v * v * 0.22 // lean with the wind
      q.setXYZ(i, px, (top + 0.55) * hgt, pz)
    }
    lumpy(geo, 0.07, 2.6, o)
    const m = add(g, geo, chalk, x, -0.02, z); m.scale.setScalar(s); m.rotation.y = o
  }
  seed = 11
  for (let i = 0; i < 9; i++) {
    const a = rnd() * 6.28, r = 0.6 + rnd() * 1.7
    add(g, lumpy(new THREE.SphereGeometry(0.12 + rnd() * 0.18, 16, 10).scale(1, 0.6, 1), 0.04, 5, i), chalk, Math.cos(a) * r, 0, Math.sin(a) * r)
  }
  const dark = std({ color: '#3b302a', roughness: 0.7 })
  const pebble = new THREE.DodecahedronGeometry(0.05)
  for (let i = 0; i < 22; i++) {
    const a = rnd() * 6.28, r = 0.3 + rnd() * 2.1
    const m = add(g, pebble, dark, Math.cos(a) * r, 0.015, Math.sin(a) * r); m.scale.setScalar(0.35 + rnd() * 0.6); m.rotation.set(rnd() * 3, rnd() * 3, 0)
  }
  return { group: g, top: 1.75, center: 0.7 }
}

// ======================================================================= Luxor: balloons over a temple
function balloonTex(cols: string[]) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256
  const g = c.getContext('2d')!, n = 16
  for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect((i / n) * 512, 0, 512 / n + 1, 256) }
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, 150, 512, 10)
  g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < n; i++) g.fillRect((i / n) * 512, 0, 2, 256)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}
function balloon(cols: string[], glow: THREE.Texture) {
  const b = new THREE.Group()
  const prof = [[0.15, 0], [0.22, 0.12], [0.36, 0.36], [0.5, 0.63], [0.6, 0.92], [0.63, 1.12], [0.6, 1.32], [0.5, 1.5], [0.32, 1.62], [0.12, 1.68], [0.001, 1.69]].map(([x, y]) => new THREE.Vector2(x, y))
  const env = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), std({ map: balloonTex(cols), roughness: 0.55, side: THREE.DoubleSide }))
  env.castShadow = true; b.add(env)
  const wicker = std({ color: '#7a5532', roughness: 1 })
  add(b, box(0.2, 0.15, 0.2), wicker, 0, -0.42, 0)
  const pts: number[] = []
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) pts.push(sx * 0.14, 0.02, sz * 0.14, sx * 0.09, -0.27, sz * 0.09)
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  b.add(new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#3a2a1a' })))
  const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: '#ffb35a', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }))
  fl.position.y = -0.12; fl.scale.setScalar(0.45); b.add(fl)
  return { b, fl }
}
function luxor(glow: THREE.Texture): Landmark {
  const g = new THREE.Group()
  plinth(g, std({ map: sand([206, 166, 116]), roughness: 1 }))
  const tex = blocks([214, 176, 124], 12, 5)
  const stone = std({ map: tex, bumpMap: tex, bumpScale: 1.5 })
  const dark = std({ color: '#2a1a10', roughness: 1 })
  // pylon gateway
  for (const x of [-0.66, 0.66]) { add(g, taperBox(1.05, 1.3, 0.5, 0.15, 0.25), stone, x, 0, -1.1); add(g, box(1.0, 0.07, 0.42), stone, x, 1.3, -1.1) }
  add(g, box(0.4, 0.98, 0.44), stone, 0, 0, -1.1)
  add(g, box(0.2, 0.62, 0.05), dark, 0, 0, -0.86)
  // obelisk with gilded tip
  const gold = new THREE.MeshStandardMaterial({ color: '#e8c16e', metalness: 1, roughness: 0.25 })
  add(g, taperBox(0.17, 1.75, 0.17, 0.35), stone, -0.42, 0, -0.45)
  add(g, pyramidGeo(0.111, 0.13), gold, -0.42, 1.75, -0.45)
  // papyrus colonnade
  for (const x of [-0.55, 0.55]) for (const z of [0.15, 0.7, 1.25]) {
    add(g, new THREE.CylinderGeometry(0.11, 0.13, 0.95, 18).translate(0, 0.475, 0), stone, x, 0, z)
    add(g, new THREE.CylinderGeometry(0.2, 0.11, 0.2, 18).translate(0, 0.1, 0), stone, x, 0.95, z)
    add(g, box(0.26, 0.06, 0.26), stone, x, 1.15, z)
  }
  for (const x of [-0.55, 0.55]) add(g, box(0.18, 0.1, 1.4), stone, x, 1.21, 0.7)
  // balloons
  const bal = [
    { ...balloon(['#c8402c', '#f0b545', '#c8402c', '#1f5f7a'], glow), p: [0.35, 3.15, 0.15], s: 1 },
    { ...balloon(['#f2e3c2', '#2f7d6d', '#f2e3c2', '#d9733a'], glow), p: [-1.35, 2.55, -0.25], s: 0.74 },
    { ...balloon(['#1f3f6a', '#f0c75a', '#d8402f'], glow), p: [1.45, 3.75, -0.85], s: 0.62 },
  ]
  for (const o of bal) { o.b.position.set(o.p[0], o.p[1], o.p[2]); o.b.scale.setScalar(o.s); g.add(o.b) }
  return {
    group: g, top: 4.9, center: 1.9,
    update(t) { bal.forEach((o, i) => { o.b.position.y = o.p[1] + Math.sin(t * 0.7 + i * 2) * 0.12; o.b.rotation.y = t * 0.1 + i; o.fl.material.opacity = 0.6 + Math.sin(t * 13 + i) * 0.25 }) },
  }
}

// ======================================================================= Aswan: felucca and Philae
function palm(parent: THREE.Object3D, x: number, y: number, z: number, h: number, lean: number) {
  const trunk = std({ color: '#6a4a2e', roughness: 1 }), leaf = std({ color: '#3f6b2a', roughness: 0.8, side: THREE.DoubleSide })
  const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.z = lean; parent.add(p)
  add(p, new THREE.CylinderGeometry(0.025, 0.04, h, 8).translate(0, h / 2, 0), trunk)
  for (let i = 0; i < 8; i++) {
    const f = new THREE.PlaneGeometry(0.42, 0.08, 6, 1), pos = f.attributes.position
    for (let j = 0; j < pos.count; j++) { const u = pos.getX(j) + 0.21; pos.setY(j, pos.getY(j) - u * u * 0.9); pos.setX(j, u) }
    f.computeVertexNormals()
    const m = add(p, f, leaf, 0, h, 0); m.rotation.set(-0.2, (i / 8) * Math.PI * 2, 0.15)
  }
}
function aswan(): Landmark {
  const g = new THREE.Group()
  const waterBump = grainBump(0.5).clone()
  const water = new THREE.MeshStandardMaterial({ color: '#1b6670', roughness: 0.12, metalness: 0.35, bumpMap: waterBump, bumpScale: 0.6, envMapIntensity: 1.2 })
  plinth(g, water)
  // granite island with sand on top
  const granite = std({ color: '#5b4038', roughness: 0.6, bumpMap: grainBump(1.2), bumpScale: 2 })
  add(g, lumpy(new THREE.SphereGeometry(1, 40, 20).scale(1.35, 0.42, 0.95), 0.12, 1.6, 3), granite, -0.55, -0.12, -0.7)
  add(g, lumpy(new THREE.SphereGeometry(0.35, 20, 12).scale(1, 0.5, 1), 0.06, 3, 5), granite, 1.4, -0.04, -1.2)
  add(g, new THREE.CylinderGeometry(1.0, 1.05, 0.1, 32).scale(1.2, 1, 0.82), std({ map: sand([206, 170, 120]), roughness: 1 }), -0.55, 0.22, -0.7)
  // Trajan's kiosk
  const tex = blocks([214, 180, 130], 10, 4), stone = std({ map: tex, bumpMap: tex, bumpScale: 1.2 })
  const k = new THREE.Group(); k.position.set(-0.45, 0.27, -0.72); g.add(k)
  add(k, box(1.25, 0.06, 0.85), stone)
  const cols: [number, number][] = []
  for (let i = 0; i < 5; i++) cols.push([-0.55 + i * 0.275, -0.36], [-0.55 + i * 0.275, 0.36])
  for (const z of [-0.12, 0.12]) cols.push([-0.55, z], [0.55, z])
  for (const [x, z] of cols) {
    add(k, new THREE.CylinderGeometry(0.045, 0.05, 0.66, 12).translate(0, 0.33, 0), stone, x, 0.06, z)
    add(k, new THREE.CylinderGeometry(0.08, 0.045, 0.1, 12).translate(0, 0.05, 0), stone, x, 0.72, z)
  }
  add(k, box(1.24, 0.12, 0.08), stone, 0, 0.82, -0.36); add(k, box(1.24, 0.12, 0.08), stone, 0, 0.82, 0.36)
  add(k, box(0.08, 0.12, 0.8), stone, -0.55, 0.82, 0); add(k, box(0.08, 0.12, 0.8), stone, 0.55, 0.82, 0)
  for (let i = 0; i < 4; i++) add(k, box(0.24, 0.22, 0.03), stone, -0.41 + i * 0.275, 0.06, 0.36)
  palm(g, -1.55, 0.24, -0.35, 0.7, 0.15); palm(g, -1.35, 0.24, -1.15, 0.85, -0.1); palm(g, 0.45, 0.24, -0.25, 0.6, -0.2)
  // felucca
  const boat = new THREE.Group(); g.add(boat)
  const hullM = std({ color: '#efe8da', roughness: 0.6 }), trim = std({ color: '#1f5f7a', roughness: 0.6 })
  const hull = new THREE.SphereGeometry(0.5, 28, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1.05, 0.34, 0.3)
  add(boat, hull, hullM).material = hullM
  add(boat, new THREE.CylinderGeometry(0.5, 0.5, 0.02, 28).scale(1.05, 1, 0.3), trim, 0, 0, 0)
  add(boat, new THREE.CylinderGeometry(0.012, 0.016, 1.15, 8).translate(0, 0.575, 0), std({ color: '#5a3b22' }), 0.12, 0, 0)
  const sailG = new THREE.BufferGeometry()
  const A = [-0.62, 0.1, 0], B = [0.48, 0.12, 0], C = [0.34, 1.6, 0], M = [0.07, 0.6, 0.12]
  sailG.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, ...M, ...B, ...C, ...M, ...C, ...A, ...M], 3)); sailG.computeVertexNormals()
  add(boat, sailG, std({ color: '#f7f2e8', roughness: 1, side: THREE.DoubleSide }))
  const yard = new THREE.CylinderGeometry(0.009, 0.009, 1.75, 6); yard.rotateZ(-Math.atan2(C[0] - A[0], C[1] - A[1])); yard.translate((A[0] + C[0]) / 2, (A[1] + C[1]) / 2, 0)
  add(boat, yard, std({ color: '#5a3b22' }))
  return {
    group: g, top: 1.9, center: 0.8,
    update(t) {
      const a = t * 0.12
      boat.position.set(0.85 + Math.cos(a) * 0.35, 0.03 + Math.sin(t * 1.3) * 0.015, 1.0 + Math.sin(a) * 0.25)
      boat.rotation.set(Math.sin(t * 1.1) * 0.03, -0.5 + Math.sin(a) * 0.2, Math.sin(t * 0.9) * 0.05)
      waterBump.offset.set(t * 0.02, t * 0.013)
    },
  }
}

// ======================================================================= Abu Simbel
function lathe(pts: number[][], seg = 20) { return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg) }
function colossus(stone: THREE.Material, broken = false) {
  const c = new THREE.Group()
  add(c, box(0.64, 0.95, 0.5), stone, 0, 0, -0.08)
  for (const x of [-0.11, 0.11]) {
    add(c, new THREE.CylinderGeometry(0.068, 0.078, 0.6, 14).translate(0, 0.3, 0), stone, x, 0.04, 0.36)
    add(c, new THREE.CapsuleGeometry(0.06, 0.12, 4, 10).rotateX(Math.PI / 2).scale(1, 0.5, 1), stone, x, 0.03, 0.42)
    add(c, new THREE.CapsuleGeometry(0.085, 0.36, 4, 12).rotateX(Math.PI / 2), stone, x, 0.7, 0.17)
  }
  if (broken) { add(c, lumpy(new THREE.SphereGeometry(0.22, 16, 12).scale(1, 0.9, 0.7), 0.06, 6), stone, 0, 0.9, -0.02); return c }
  add(c, lathe([[0.001, 0], [0.15, 0], [0.16, 0.12], [0.2, 0.36], [0.23, 0.5], [0.2, 0.56], [0.08, 0.6], [0.001, 0.6]]).scale(1, 1, 0.6), stone, 0, 0.76, -0.02)
  for (const x of [-0.23, 0.23]) {
    add(c, new THREE.CapsuleGeometry(0.055, 0.28, 4, 10), stone, x, 1.06, -0.02)
    add(c, new THREE.CapsuleGeometry(0.05, 0.3, 4, 10).rotateX(Math.PI / 2), stone, x * 0.82, 0.86, 0.18)
  }
  add(c, lathe([[0.001, 0], [0.24, 0], [0.2, 0.12], [0.15, 0.3], [0.001, 0.32]]).scale(1, 1, 0.55), stone, 0, 1.28, -0.05)
  add(c, new THREE.SphereGeometry(0.115, 18, 14).scale(0.95, 1.2, 1), stone, 0, 1.52, 0.03)
  add(c, new THREE.CapsuleGeometry(0.02, 0.07, 3, 6), stone, 0, 1.36, 0.1)
  add(c, lathe([[0.001, 0], [0.12, 0], [0.12, 0.08], [0.085, 0.1], [0.075, 0.22], [0.05, 0.3], [0.035, 0.33], [0.001, 0.34]], 16), stone, 0, 1.62, -0.01)
  return c
}
function abuSimbel(): Landmark {
  const g = new THREE.Group()
  plinth(g, std({ map: sand([212, 164, 104]), roughness: 1 }))
  const st = strata([206, 150, 96]), stone = std({ map: st, bumpMap: st, bumpScale: 2 })
  const statue = std({ color: '#d29e68', roughness: 0.95, bumpMap: grainBump(0.8), bumpScale: 2.5 })
  add(g, lumpy(new THREE.SphereGeometry(1, 40, 22).scale(2.35, 1.5, 1.05), 0.16, 1.3, 2), stone, 0, -0.2, -1.05)
  add(g, taperBox(4.3, 2.25, 0.55, 0.05, 0), stone, 0, 0, -0.35)
  for (let i = 0; i < 18; i++) add(g, new THREE.SphereGeometry(0.06, 8, 6).scale(1, 1.4, 1), statue, -1.95 + i * 0.23, 2.18, -0.12)
  add(g, box(0.34, 0.64, 0.06), std({ color: '#140d08', roughness: 1 }), 0, 0, -0.06)
  add(g, box(0.22, 0.4, 0.08), statue, 0, 1.05, -0.07)
  ;[-1.55, -0.52, 0.52, 1.55].forEach((x, i) => { const c = colossus(statue, i === 1); c.position.set(x, 0, 0.12); c.scale.setScalar(1.12); g.add(c) })
  // the fallen head of the second colossus
  const head = new THREE.Group(); head.position.set(-0.75, 0.12, 1.05); head.rotation.set(0.3, 0.6, 1.2); g.add(head)
  add(head, new THREE.SphereGeometry(0.14, 14, 10).scale(1, 1.2, 1), statue)
  add(head, new THREE.CylinderGeometry(0.08, 0.13, 0.3, 12), statue, 0, 0.26, 0)
  return { group: g, top: 2.55, center: 1.1 }
}

// ======================================================================= Hurghada: a slice of the Red Sea
function coralBranch(geos: THREE.BufferGeometry[], o: THREE.Vector3, dir: THREE.Vector3, len: number, r: number, depth: number) {
  const end = o.clone().addScaledVector(dir, len)
  const g = new THREE.CylinderGeometry(r * 0.7, r, len, 6).translate(0, len / 2, 0)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)); g.translate(o.x, o.y, o.z)
  geos.push(g)
  if (depth === 0) { geos.push(new THREE.SphereGeometry(r * 0.9, 6, 4).translate(end.x, end.y, end.z)); return }
  const n = 2 + Math.floor(rnd() * 2)
  for (let i = 0; i < n; i++) {
    const d = dir.clone().add(new THREE.Vector3((rnd() - 0.5) * 1.3, rnd() * 0.4, (rnd() - 0.5) * 1.3)).normalize()
    coralBranch(geos, end, d, len * 0.72, r * 0.7, depth - 1)
  }
}
function hurghada(): Landmark {
  const g = new THREE.Group()
  plinth(g, std({ map: sand([232, 216, 186]), roughness: 1 }))
  seed = 23
  const colors = ['#e8687a', '#f08a4b', '#a463c9', '#f2c94c']
  colors.forEach((col, ci) => {
    const geos: THREE.BufferGeometry[] = []
    for (let k = 0; k < 3; k++) {
      const a = rnd() * 6.28, r = 0.4 + rnd() * 1.6
      coralBranch(geos, new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r), new THREE.Vector3(0, 1, 0), 0.32 + rnd() * 0.15, 0.05, 3)
    }
    const m = add(g, mergeGeometries(geos), std({ color: col, roughness: 0.7 })); m.userData.c = ci
  })
  const brain = std({ color: '#c9b36a', roughness: 0.9, bumpMap: grainBump(2.5), bumpScale: 4 })
  for (let i = 0; i < 6; i++) { const a = rnd() * 6.28, r = 0.3 + rnd() * 1.8; add(g, lumpy(new THREE.SphereGeometry(0.16 + rnd() * 0.14, 20, 12).scale(1, 0.7, 1), 0.03, 7, i), brain, Math.cos(a) * r, 0.02, Math.sin(a) * r) }
  const table = std({ color: '#c88f6a', roughness: 0.85 })
  for (const [x, z, s] of [[-1.2, -0.6, 1], [1.0, 1.0, 0.8], [0.3, -1.4, 0.7]]) {
    add(g, new THREE.CylinderGeometry(0.05, 0.08, 0.35 * s, 8).translate(0, 0.175 * s, 0), table, x, 0, z)
    add(g, lumpy(new THREE.CylinderGeometry(0.42 * s, 0.38 * s, 0.05, 24), 0.03, 4), table, x, 0.35 * s, z)
  }
  const fan = std({ color: '#7d3fa3', roughness: 0.8, side: THREE.DoubleSide })
  add(g, lumpy(new THREE.CircleGeometry(0.4, 20, 0, Math.PI).translate(0, 0, 0), 0.04, 5), fan, -0.2, 0, -1.9).rotation.y = 0.3
  // a shallow lagoon over the reef
  const surfBump = grainBump(0.4).clone()
  const surf = new THREE.Mesh(new THREE.CircleGeometry(PLINTH_R * 0.92, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#36bfc4', transparent: true, opacity: 0.42, roughness: 0.06, metalness: 0.3, bumpMap: surfBump, bumpScale: 1, alphaMap: fadeTex(), depthWrite: false }))
  surf.position.y = 0.62; surf.renderOrder = 7; g.add(surf)
  const fishCols = ['#f28a2e', '#f4d03f', '#3aa0d8', '#f28a2e', '#ffffff']
  const fish: { m: THREE.Mesh; r: number; y: number; s: number; o: number }[] = []
  for (let i = 0; i < 18; i++) {
    const body = new THREE.SphereGeometry(0.06, 10, 8).scale(1, 0.75, 2.1)
    const tail = new THREE.ConeGeometry(0.05, 0.08, 4).rotateX(-Math.PI / 2).scale(0.3, 1, 1).translate(0, 0, -0.15)
    const m = add(g, mergeGeometries([body, tail]), std({ color: fishCols[i % fishCols.length], roughness: 0.4, metalness: 0.2 }))
    fish.push({ m, r: 0.5 + rnd() * 1.4, y: 0.18 + rnd() * 0.35, s: (0.25 + rnd() * 0.3) * (i % 3 ? 1 : -1), o: rnd() * 6.28 })
  }
  return {
    group: g, top: 1.0, center: 0.4,
    update(t) {
      for (const f of fish) {
        const a = f.o + t * f.s
        f.m.position.set(Math.cos(a) * f.r, f.y + Math.sin(t * 1.5 + f.o) * 0.05, Math.sin(a) * f.r)
        f.m.rotation.y = -a + (f.s > 0 ? Math.PI : 0)
      }
      surfBump.offset.set(t * 0.03, t * 0.02)
    },
  }
}

// ======================================================================= Mount Sinai
function sinai(glow: THREE.Texture): Landmark {
  const g = new THREE.Group()
  plinth(g, std({ map: sand([150, 96, 70]), roughness: 1 }))
  const R = PLINTH_R - 0.05
  const geo = new THREE.RingGeometry(0.0001, R, 160, 60).rotateX(-Math.PI / 2)
  const p = geo.attributes.position, colors: number[] = []
  const peaks: [number, number, number, number][] = [[0.15, -0.35, 2.9, 1.0], [-1.0, 0.25, 1.6, 0.75], [0.95, 0.55, 1.2, 0.7], [-0.4, -1.4, 1.3, 0.7]]
  const mon = [1.25, 1.2]
  const lo: RGB = [46, 24, 18], mid: RGB = [96, 46, 32], hi: RGB = [168, 98, 64]
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z)
    let h = 0
    for (const [px, pz, ph, pr] of peaks) h = Math.max(h, ph * Math.exp(-Math.pow(Math.hypot(x - px, z - pz) / pr, 1.15)))
    let ridge = 0, amp = 0.5, fq = 1.6
    for (let o = 0; o < 4; o++) { const r1 = 1 - Math.abs(n3(x * fq, 3.3, z * fq) * 2 - 1); ridge += r1 * r1 * amp; amp *= 0.5; fq *= 2.1 }
    h += (ridge - 0.25) * 0.9 * Math.min(1, h * 0.8 + 0.15)
    h *= Math.min(1, Math.max(0, (R - r) / 0.5))
    h *= Math.min(1, 0.25 + Math.hypot(x - mon[0], z - mon[1]) / 0.6)
    p.setY(i, h)
    const k = Math.min(1, h / 2.6), nn = fbm3(x * 4, h * 3, z * 4, 3)
    const a = k < 0.5 ? lo.map((v, j) => v + (mid[j] - v) * k * 2) : mid.map((v, j) => v + (hi[j] - v) * (k - 0.5) * 2)
    const s = 0.75 + nn * 0.5
    colors.push(a[0] / 255 * s, a[1] / 255 * s, a[2] / 255 * s)
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geo.computeVertexNormals()
  const mtn = add(g, geo, std({ vertexColors: true, roughness: 0.95, bumpMap: grainBump(1.5), bumpScale: 2 })); mtn.position.y = 0.002
  // St Catherine's Monastery at the foot
  const wall = std({ color: '#d9c39a', roughness: 0.95 }), roof = std({ color: '#7d5a3c', roughness: 0.8 })
  const m = new THREE.Group(); m.position.set(mon[0], 0.02, mon[1]); m.rotation.y = -0.6; g.add(m)
  add(m, box(0.62, 0.26, 0.5), wall)
  add(m, box(0.18, 0.2, 0.36), wall, -0.05, 0.26, 0)
  add(m, new THREE.CylinderGeometry(0.13, 0.13, 0.36, 3).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).scale(1, 0.6, 1), roof, -0.05, 0.5, 0)
  add(m, box(0.08, 0.32, 0.08), wall, 0.12, 0.26, -0.1)
  add(m, new THREE.ConeGeometry(0.07, 0.1, 4), roof, 0.12, 0.63, -0.1)
  for (let i = 0; i < 7; i++) add(m, new THREE.ConeGeometry(0.04, 0.4, 6).translate(0, 0.2, 0), std({ color: '#2f5a2a' }), 0.38 + (i % 2) * 0.08, 0, -0.25 + i * 0.08)
  // summit chapel catching the sunrise
  let mi = 0; for (let i = 1; i < p.count; i++) if (p.getY(i) > p.getY(mi)) mi = i
  const peak = [p.getX(mi), p.getY(mi), p.getZ(mi)]
  const sum = new THREE.Group(); sum.position.set(peak[0], peak[1] + 0.02, peak[2]); g.add(sum)
  add(sum, box(0.1, 0.08, 0.14), std({ color: '#f4efe6' }))
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: '#ffc56e', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }))
  sun.position.y = 0.12; sun.scale.setScalar(0.9); sum.add(sun)
  // pilgrims' path
  const path: number[] = []
  for (let i = 0; i <= 40; i++) {
    const f = i / 40, x = mon[0] + (peak[0] - mon[0]) * f + Math.sin(f * 30) * 0.12 * (1 - f), z = mon[1] + (peak[2] - mon[1]) * f
    path.push(x, 0, z)
  }
  // drape the path over the terrain by sampling the same height function
  for (let i = 0; i < path.length; i += 3) {
    const x = path[i], z = path[i + 2]
    let best = 0, bd = 1e9
    for (let j = 0; j < p.count; j += 7) { const d = (p.getX(j) - x) ** 2 + (p.getZ(j) - z) ** 2; if (d < bd) { bd = d; best = p.getY(j) } }
    path[i + 1] = best + 0.03
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(path, 3))
  g.add(new THREE.Line(pg, new THREE.LineDashedMaterial({ color: '#f3d9a0', dashSize: 0.05, gapSize: 0.04 })).computeLineDistances())
  return { group: g, top: 3.2, center: 1.3, update(t) { sun.material.opacity = 0.75 + Math.sin(t * 1.5) * 0.25 } }
}

// where the camera should aim (height above the plinth) and how tall the label sits, known before building
export const META: Record<string, { top: number; center: number }> = {
  cairo: { top: 1.6, center: 0.7 }, white: { top: 1.75, center: 0.7 }, luxor: { top: 4.9, center: 1.9 }, aswan: { top: 1.9, center: 0.8 },
  abusimbel: { top: 2.55, center: 1.1 }, hurghada: { top: 1.0, center: 0.4 }, sinai: { top: 3.2, center: 1.3 },
}

// A photoreal miniature render (transparent WebP) standing on the map, with a soft contact shadow.
// `aspect` is the image's height / width; the ground of the diorama sits about a fifth up from its bottom edge.
export const MINI_BASE = 0.2
export const HOVER = 1.5 // miniatures float this high over the map
export function buildMini(src: string, width: number, aspect: number, base = MINI_BASE): Landmark {
  const g = new THREE.Group(), height = width * aspect
  // floating part: pedestal + render, bobbing gently
  const float = new THREE.Group(); float.position.y = HOVER; g.add(float)
  const tex = new THREE.TextureLoader().load(src)
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false }))
  spr.center.set(0.5, base); spr.scale.set(width, height, 1); spr.renderOrder = 10; float.add(spr)
  // glow underneath and a fine beam down to the place
  const glowC = document.createElement('canvas'); glowC.width = glowC.height = 128
  const gx = glowC.getContext('2d')!, gg = gx.createRadialGradient(64, 64, 0, 64, 64, 64)
  gg.addColorStop(0, 'rgba(255,214,140,.9)'); gg.addColorStop(0.35, 'rgba(240,180,90,.35)'); gg.addColorStop(1, 'rgba(240,180,90,0)')
  gx.fillStyle = gg; gx.fillRect(0, 0, 128, 128)
  const glowT = new THREE.CanvasTexture(glowC)
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))
  pool.position.y = 0.04; pool.renderOrder = 9; g.add(pool)
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, HOVER, 8, 1, true).translate(0, HOVER / 2, 0), new THREE.MeshBasicMaterial({ color: '#ffd796', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }))
  g.add(beam)
  return {
    group: g, top: HOVER + height * (1 - base), center: HOVER + height * (0.5 - base),
    update(t) {
      float.position.y = HOVER + Math.sin(t * 0.9) * 0.07
      pool.material.opacity = 0.75 + Math.sin(t * 0.9) * 0.15
    },
    orient(cam) {
      // face the camera and match the ellipse of the render's base at the current viewing angle
      const d = cam.clone().sub(g.getWorldPosition(new THREE.Vector3()))
      g.rotation.y = Math.atan2(d.x, d.z)
      const elev = Math.max(0.25, Math.asin(Math.min(1, d.y / d.length())))
      const xr = width * 0.47, zr = Math.min(width * 0.47, (height * 0.2) / Math.sin(elev))
      pool.scale.set(xr * 2.2, 1, zr * 2.4)
    },
  }
}

export function buildLandmark(id: string, glow: THREE.Texture): Landmark | null {
  switch (id) {
    case 'cairo': return giza()
    case 'white': return whiteDesert()
    case 'luxor': return luxor(glow)
    case 'aswan': return aswan()
    case 'abusimbel': return abuSimbel()
    case 'hurghada': return hurghada()
    case 'sinai': return sinai(glow)
  }
  return null
}
