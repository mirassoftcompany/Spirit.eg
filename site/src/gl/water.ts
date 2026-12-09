// Living Nile: a real photograph whose river surface moves, glints and ripples under the pointer.
import * as THREE from 'three'

export function createWater(canvas: HTMLCanvasElement, src: string, opts: { horizon: number; mask: string }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25))
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const tex = new THREE.TextureLoader().load(src, (t) => { uni.uImg.value.set(t.image.width, t.image.height) })
  tex.colorSpace = THREE.SRGBColorSpace
  tex.minFilter = THREE.LinearFilter
  // white where there is open water, black on the ships and the shore: effects stay on the water only
  const maskTex = new THREE.TextureLoader().load(opts.mask)
  const uni = {
    uTex: { value: tex }, uRes: { value: new THREE.Vector2(1, 1) }, uImg: { value: new THREE.Vector2(3, 2) },
    uTime: { value: 0 }, uZoom: { value: 0 }, uMouse: { value: new THREE.Vector2(0.5, 0.3) }, uMouseT: { value: 0 },
    uHorizon: { value: opts.horizon }, uMask: { value: maskTex },
  }
  const mat = new THREE.ShaderMaterial({
    uniforms: uni,
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: /* glsl */ `uniform sampler2D uTex; uniform vec2 uRes, uImg, uMouse; uniform float uTime, uZoom, uMouseT, uHorizon; uniform sampler2D uMask; varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
      vec2 cover(vec2 uv){ float ra = uRes.x / uRes.y, ia = uImg.x / uImg.y;
        vec2 s = ra > ia ? vec2(1., ia / ra) : vec2(ra / ia, 1.); vec2 c = vec2(.62, .5); return (uv - .5) * s / (1. + uZoom) + .5 + (c - .5) * uZoom / (1. + uZoom); }
      void main(){
        vec2 uv = cover(vUv);
        float water = texture2D(uMask, uv).r;
        float depth = clamp((uHorizon - uv.y) / uHorizon, 0., 1.);
        float amp = water * (.0012 + .0065 * depth);
        float k = 1. / (.08 + depth);
        vec2 off = vec2(
          (vn(vec2(uv.x * 8., uv.y * 60. * k) + vec2(uTime * .4, -uTime * .9)) - .5) * amp * 1.6,
          (vn(vec2(uv.x * 14., uv.y * 90. * k) + vec2(-uTime * .3, uTime * 1.2)) - .5) * amp * 2.2);
        vec2 asp = vec2(uRes.x / uRes.y, 1.);
        vec2 m = cover(uMouse);
        float d = distance(uv * asp, m * asp);
        float rip = sin(d * 110. - uTime * 7.) * exp(-d * 10.) * uMouseT * water;
        off += normalize(uv - m + 1e-4) * rip * .006;
        // never pull ship or shore pixels into the water, nor push water onto the ship
        float keep = texture2D(uMask, uv + off).r * water;
        vec3 col = mix(texture2D(uTex, uv).rgb, texture2D(uTex, uv + off).rgb, keep);
        float glint = pow(vn(vec2((uv.x + off.x * 4.) * 420., uv.y * 1100. * k) + vec2(uTime * 2., -uTime)), 26.);
        col += vec3(1., .86, .62) * glint * water * (.25 + depth) * .9;
        col += vec3(.9, .95, 1.) * max(rip, 0.) * .08 * water;
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }`,
  })
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat))
  const t0 = performance.now()
  const clock = { getElapsedTime: () => (performance.now() - t0) / 1000 }
  const target = new THREE.Vector2(0.5, 0.3)
  let mt = 0
  canvas.parentElement!.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect()
    target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height); mt = 1
  })
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false); uni.uRes.value.set(w, h)
  }
  let running = false
  const loop = () => {
    if (!running) return
    uni.uTime.value = clock.getElapsedTime()
    uni.uMouse.value.lerp(target, 0.08)
    mt *= 0.985; uni.uMouseT.value += (mt - uni.uMouseT.value) * 0.1
    renderer.render(scene, camera); requestAnimationFrame(loop)
  }
  resize(); addEventListener('resize', resize)
  return {
    setZoom(z: number) { uni.uZoom.value = z },
    start() { if (!running) { running = true; resize(); loop() } },
    stop() { running = false },
  }
}
