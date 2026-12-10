// The caravan in the hero: a looping video packed as colour (top half) over alpha (bottom half),
// composited in WebGL so it works in every browser. The still image stays until the first frame is drawn.
export function caravan(host: HTMLElement, src: string): (() => void) | null {
  const still = host.querySelector('img')
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
  if (!gl || !still) return null
  const video = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto' })
  video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.crossOrigin = 'anonymous'
  const sh = (type: number, code: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, code); gl.compileShader(s); return s }
  const prog = gl.createProgram()!
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D t;varying vec2 v;void main(){vec3 c=texture2D(t,vec2(v.x,v.y*.5)).rgb;float a=texture2D(t,vec2(v.x,v.y*.5+.5)).r;gl_FragColor=vec4(min(c,vec3(a)),a);}'))
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  canvas.className = 'h-cv'
  let raf = 0, shown = false, running = false
  const draw = () => {
    raf = requestAnimationFrame(draw)
    if (video.readyState < 2) return
    if (canvas.width !== video.videoWidth) { canvas.width = video.videoWidth; canvas.height = video.videoHeight / 2; gl.viewport(0, 0, canvas.width, canvas.height) }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    if (!shown) { shown = true; host.appendChild(canvas); host.classList.add('live') }
  }
  const start = () => { if (running) return; running = true; video.play().then(() => { raf = requestAnimationFrame(draw) }).catch(() => { running = false }) }
  const stop = () => { running = false; cancelAnimationFrame(raf); video.pause() }
  video.src = src
  start()
  return () => { if (document.hidden) stop(); else start() }
}
