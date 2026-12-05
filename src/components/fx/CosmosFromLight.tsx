import { useEffect, useRef } from "react"

/**
 * "First light": a universe born from a single point of light, drawn in flat, bright colour.
 *
 * Timeline: a solid white star ignites above the wordmark, a sharp wave runs outward, and stars spiral out
 * of it into a turning galaxy and a star field. Afterwards the star keeps sending out thin orange rings.
 *
 * Everything is crisp: hard-edged discs, thin lines and tapered rays. No haze, no bloom.
 *
 * Two raw-WebGL canvases, no library:
 *  - the star, its rings and rays are one fragment shader;
 *  - the stars are drawn on top. Every position is computed in the vertex shader from the time alone,
 *    so the CPU does almost nothing per frame.
 * Rendering stops while the hero is off screen or the tab is hidden. With "reduce motion" on, one settled
 * frame is drawn. Without WebGL the hero stays plain.
 *
 * The light and the galaxy are placed from the element marked [data-light-anchor] (the wordmark heading).
 */

const COMMON = `
  precision highp float;
  uniform vec2 uRes;      // hero size in CSS px
  uniform float uTime;
  uniform vec2 uLight;    // where the first light is, CSS px from the hero's top-left
  uniform vec2 uCentre;   // centre of the galaxy (behind the wordmark)
  float galaxyRadius() { return clamp(uRes.y * 0.92, uRes.x * 0.6, uRes.x * 0.9) * min(1.0, 0.55 + 300.0 / uRes.x); }
  const float TILT = -0.19;
  const float SQUASH = 0.43;
`

const QUAD_VERTEX = `
  attribute vec2 position;
  void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

const SKY_FRAGMENT = `
  ${COMMON}
  uniform float uScale;   // canvas px per CSS px
  uniform float uK;       // size of the star: 1 on large screens, smaller on phones

  const vec3 ORANGE = vec3(1.0, 0.373, 0.0);
  const vec3 AMBER = vec3(1.0, 0.69, 0.0);

  // hard edge with one canvas pixel of smoothing
  float fill(float d) { return clamp(0.5 - d * uScale * uK, 0.0, 1.0); }
  float easeOut(float t) { return 1.0 - pow(1.0 - clamp(t, 0.0, 1.0), 3.0); }

  void main() {
    vec2 px = vec2(gl_FragCoord.x, uRes.y * uScale - gl_FragCoord.y) / uScale;
    vec2 d = (px - uLight) / uK;
    float r = length(d);
    float H = uRes.y;
    vec3 ground = vec3(0.0784);                // = --neu-bg #141414
    vec3 col = mix(vec3(0.02), ground, smoothstep(H * 0.55, H * 0.98, px.y));

    float ignite = easeOut((uTime - 0.12) / 0.4);
    float beat = 1.0 + 0.07 * sin(uTime * 2.1);
    // a quick over-size pop at the moment of birth
    float pop = 1.0 + 1.1 * exp(-pow((uTime - 0.5) * 4.0, 2.0));

    // rays: long and short in turn, tapering to a point
    float ang = atan(d.y, d.x) - uTime * 0.07;
    float slice = 6.2831853 / 16.0;
    float k = floor(ang / slice + 0.5);
    float off = abs(ang - k * slice) * r;
    float len = (mod(k, 2.0) < 0.5 ? 104.0 : 62.0) * ignite * pop * beat;
    float width = 2.3 * max(0.0, 1.0 - (r - 26.0) / max(len - 26.0, 1.0));
    float ray = fill(off - width) * step(26.0, r) * step(r, len);
    col = mix(col, mod(k, 2.0) < 0.5 ? ORANGE : AMBER, ray);

    // a fine straight streak either side
    float streakLen = uRes.x * 0.2 * ignite / uK;
    float taper = max(0.0, 1.0 - abs(d.x) / max(streakLen, 1.0));
    col = mix(col, vec3(1.0), fill(abs(d.y) - 1.3 * taper) * step(30.0, abs(d.x)) * step(0.001, taper) * taper);

    // thin orange rings leaving the star, one after another
    for (int i = 0; i < 3; i++) {
      float ph = fract(uTime * 0.17 + float(i) / 3.0);
      float radius = 30.0 + ph * 230.0;
      float a = (1.0 - ph) * (1.0 - ph) * smoothstep(1.2, 2.4, uTime);
      col = mix(col, ORANGE, fill(abs(r - radius) - 0.8) * a * 0.9);
    }

    // the wave that carries creation outward
    float grow = easeOut((uTime - 0.45) / 2.4);
    float front = grow * length(uRes) / uK;
    float wave = fill(abs(r - front) - 3.0 * (1.0 - grow)) * step(0.45, uTime) * (1.0 - grow);
    wave += fill(abs(r - front * 0.82) - 1.6 * (1.0 - grow)) * step(0.45, uTime) * (1.0 - grow);
    col = mix(col, ORANGE, clamp(wave, 0.0, 1.0));

    // the star itself: white disc, a gap, a solid orange ring
    col = mix(col, ORANGE, fill(abs(r - 20.0 * ignite * pop * beat) - 3.0) * ignite);
    col = mix(col, vec3(1.0), fill(r - 11.0 * ignite * pop * beat) * ignite);

    col += (fract(sin(dot(gl_FragCoord.xy, vec2(127.1, 311.7))) * 43758.5453) - 0.5) / 255.0;  // dither: no banding
    gl_FragColor = vec4(col, 1.0);
  }
`

const STAR_VERTEX = `
  ${COMMON}
  attribute vec4 seed;
  attribute float kind;   // 0 galaxy, 1 field, 2 motes shed by the first light
  uniform float uPixel;   // canvas px per CSS px
  varying vec3 vColor;
  varying float vAlpha;
  varying float vFlare;

  float h(float n) { return fract(sin(n) * 43758.5453123); }

  void main() {
    float r1 = h(seed.x * 91.7 + seed.w * 13.1);
    float r2 = h(seed.y * 53.3 + seed.z * 71.9);
    vec2 pos;
    float alpha;
    float size = 0.68 + pow(seed.w, 7.0) * 2.5;
    float heat = 0.0;
    float warmth = 0.0;

    if (kind > 1.5) {
      float ph = fract(uTime * (0.05 + seed.z * 0.07) + seed.x);
      float a = seed.y * 6.28318;
      float reach = pow(ph, 1.35) * (70.0 + seed.w * 240.0);
      pos = uLight + vec2(cos(a), sin(a)) * reach;
      alpha = smoothstep(0.0, 0.1, ph) * (1.0 - smoothstep(0.35, 1.0, ph)) * smoothstep(1.4, 3.0, uTime) * 0.75;
      heat = 1.0 - smoothstep(0.0, 0.4, ph);
      size *= 0.85;
    } else {
      vec2 target;
      float delay;
      if (kind < 0.5) {
        float rn = pow(seed.y, 0.75);
        float arm = floor(seed.z * 2.0);
        // two arms; the sum of two random numbers crowds the stars onto each arm's spine
        float spread = (seed.w + r2 - 1.0) * 0.46 * (1.0 - rn * 0.4);
        float th = arm * 3.14159 + rn * 5.6 + spread + uTime * 0.045;
        vec2 e = vec2(cos(th), sin(th) * SQUASH) * rn * galaxyRadius();
        e.y += (r1 - 0.5) * 18.0 * (1.0 - rn);
        float c = cos(TILT), s = sin(TILT);
        target = uCentre + mat2(c, s, -s, c) * e;
        delay = 0.5 + rn * 0.95 + r2 * 0.65;
        alpha = 1.2 - rn * 0.42;
        size *= 1.28;
        warmth = 1.0 - smoothstep(0.1, 0.5, rn);
      } else {
        target = vec2(seed.x * uRes.x, 4.0 + seed.y * (uRes.y - 30.0));
        target += vec2(sin(uTime * 0.065 + seed.z * 6.28), cos(uTime * 0.055 + seed.w * 6.28)) * 6.0;
        delay = 0.45 + r2 * 1.7;
        alpha = 0.3 + seed.z * 0.62;
      }
      float k = clamp((uTime - delay) / 2.5, 0.0, 1.0);
      float ease = 1.0 - pow(1.0 - k, 4.0);
      // born inside the light, each star spirals outward to its place
      float swirl = (1.0 - ease) * (1.15 + r1 * 0.75);
      vec2 rel = target - uLight;
      rel = mat2(cos(swirl), sin(swirl), -sin(swirl), cos(swirl)) * rel;
      pos = uLight + rel * ease;
      alpha *= smoothstep(0.0, 0.08, k);
      heat = 1.0 - smoothstep(0.0, 0.85, ease);
      size *= 1.0 + heat * 0.7;
      alpha *= 0.78 + 0.22 * sin(uTime * (0.65 + seed.w * 2.2) + seed.x * 40.0);
    }

    vec3 col = vec3(1.0);
    if (r1 > 0.46) col = vec3(1.0, 0.373, 0.0);
    if (r1 > 0.80) col = vec3(1.0, 0.69, 0.0);
    if (warmth > 0.6 && r1 < 0.46) col = vec3(1.0, 0.69, 0.0);
    vColor = mix(col, vec3(1.0), heat * 0.5);

    // keep the middle calm so the wordmark and button stay easy to read
    vec2 q = (pos - uCentre - vec2(0.0, 40.0)) / vec2(min(uRes.x * 0.33, 400.0), uRes.y * 0.26);
    alpha *= 0.42 + 0.58 * smoothstep(0.5, 1.3, length(q));
    alpha *= smoothstep(uRes.y, uRes.y * 0.78, pos.y);

    vAlpha = alpha;
    vFlare = kind < 1.5 ? step(0.9945, seed.w) : 0.0;   // only a handful of stars get lens spikes
    if (vFlare > 0.5) size *= 3.2;
    gl_PointSize = max(1.0, size * 1.75 * uPixel);
    gl_Position = vec4(pos.x / uRes.x * 2.0 - 1.0, 1.0 - pos.y / uRes.y * 2.0, 0.0, 1.0);
  }
`

const STAR_FRAGMENT = `
  precision mediump float;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vFlare;
  void main() {
    vec2 p = abs(gl_PointCoord - 0.5) * 2.0;
    // most stars are crisp dots; a few are sharp four-point sparkles
    float dotShape = 1.0 - smoothstep(0.46, 0.6, length(p));
    float sparkle = 1.0 - smoothstep(0.78, 0.9, sqrt(p.x) + sqrt(p.y));
    float a = mix(dotShape, sparkle, vFlare) * clamp(vAlpha * 1.35, 0.0, 1.0);
    gl_FragColor = vec4(vColor * a, a);
  }
`

type GL = WebGLRenderingContext

function makeProgram(gl: GL, vs: string, fs: string) {
  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader))
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program))
    return null
  }
  gl.useProgram(program)
  return program
}

/** Deterministic random numbers, so the sky looks the same on every visit */
function mulberry32(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function CosmosFromLight() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    // Canvases are created inside the effect: React StrictMode runs effects twice in development
    const makeCanvas = () => {
      const canvas = document.createElement("canvas")
      canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block"
      host.appendChild(canvas)
      return canvas
    }
    const nebulaCanvas = makeCanvas()
    const starCanvas = makeCanvas()
    const options: WebGLContextAttributes = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }
    const ng = nebulaCanvas.getContext("webgl", options)
    const sg = starCanvas.getContext("webgl", options)
    const cleanupCanvases = () => {
      for (const [gl, canvas] of [[ng, nebulaCanvas], [sg, starCanvas]] as const) {
        gl?.getExtension("WEBGL_lose_context")?.loseContext()
        canvas.remove()
      }
    }
    if (!ng || !sg) return cleanupCanvases

    const nebula = makeProgram(ng, QUAD_VERTEX, SKY_FRAGMENT)
    const stars = makeProgram(sg, STAR_VERTEX, STAR_FRAGMENT)
    if (!nebula || !stars) return cleanupCanvases

    // nebula geometry: one triangle covering the canvas
    ng.bindBuffer(ng.ARRAY_BUFFER, ng.createBuffer())
    ng.bufferData(ng.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ng.STATIC_DRAW)
    const quadLoc = ng.getAttribLocation(nebula, "position")
    ng.enableVertexAttribArray(quadLoc)
    ng.vertexAttribPointer(quadLoc, 2, ng.FLOAT, false, 0, 0)

    // star data: fewer stars on small or modest devices
    const light = window.innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 4
    const counts = light ? [1900, 650, 110] : [4300, 1700, 260]
    const total = counts.reduce((sum, c) => sum + c, 0)
    const data = new Float32Array(total * 5)
    const random = mulberry32(2026)
    let n = 0
    counts.forEach((count, kind) => {
      for (let i = 0; i < count; i++) {
        data.set([random(), random(), random(), random(), kind], n * 5)
        n++
      }
    })
    sg.bindBuffer(sg.ARRAY_BUFFER, sg.createBuffer())
    sg.bufferData(sg.ARRAY_BUFFER, data, sg.STATIC_DRAW)
    const seedLoc = sg.getAttribLocation(stars, "seed")
    const kindLoc = sg.getAttribLocation(stars, "kind")
    sg.enableVertexAttribArray(seedLoc)
    sg.vertexAttribPointer(seedLoc, 4, sg.FLOAT, false, 20, 0)
    sg.enableVertexAttribArray(kindLoc)
    sg.vertexAttribPointer(kindLoc, 1, sg.FLOAT, false, 20, 16)
    sg.enable(sg.BLEND)
    sg.blendFunc(sg.ONE, sg.ONE)

    const uniforms = (gl: GL, program: WebGLProgram, scaleName: string) => ({
      res: gl.getUniformLocation(program, "uRes"),
      time: gl.getUniformLocation(program, "uTime"),
      light: gl.getUniformLocation(program, "uLight"),
      centre: gl.getUniformLocation(program, "uCentre"),
      k: gl.getUniformLocation(program, "uK"),
      scale: gl.getUniformLocation(program, scaleName),
    })
    const nu = uniforms(ng, nebula, "uScale")
    const su = uniforms(sg, stars, "uPixel")

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let elapsed = reduced ? 20 : 0
    let last = 0
    let raf = 0
    let onScreen = true

    const draw = () => {
      ng.uniform1f(nu.time, elapsed)
      ng.drawArrays(ng.TRIANGLES, 0, 3)
      sg.uniform1f(su.time, elapsed)
      sg.clear(sg.COLOR_BUFFER_BIT)
      sg.drawArrays(sg.POINTS, 0, total)
    }

    const resize = () => {
      const w = Math.max(1, host.clientWidth)
      const h = Math.max(1, host.clientHeight)
      const dpr = window.devicePixelRatio || 1
      // place the light just above the wordmark heading, and the galaxy behind it (layout positions, untouched by the entrance animation)
      const anchor = host.parentElement?.querySelector<HTMLElement>("[data-light-anchor]")
      const anchorTop = anchor ? anchor.getBoundingClientRect().top - host.getBoundingClientRect().top : h * 0.3
      const anchorHeight = anchor ? anchor.offsetHeight : h * 0.3
      const sideways = w > h && h <= 560
      const starK = sideways ? 0.72 : w <= 600 ? 0.6 : 1
      const markWidth = anchor?.querySelector("img")?.offsetWidth ?? w * 0.6
      const lightX = sideways ? Math.max(46, (w - markWidth) / 4) : w / 2
      const lightY = sideways ? anchorTop + anchorHeight * 0.34 : Math.max(Math.round(118 * starK), anchorTop - Math.round(Math.min(96, Math.max(58, h * 0.09)) * starK))
      const centreY = anchorTop + anchorHeight * 0.6
      const set = (gl: GL, canvas: HTMLCanvasElement, u: typeof nu, scale: number) => {
        canvas.width = Math.round(w * scale)
        canvas.height = Math.round(h * scale)
        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.uniform2f(u.res, w, h)
        gl.uniform2f(u.light, lightX, lightY)
        gl.uniform2f(u.centre, w / 2, centreY)
        gl.uniform1f(u.scale, canvas.width / w)
        gl.uniform1f(u.k, starK)
      }
      set(ng, nebulaCanvas, nu, Math.min(dpr, light ? 1.25 : 1.5))
      set(sg, starCanvas, su, Math.min(dpr, light ? 1.25 : 1.75))
      draw()
    }

    const frame = (now: number) => {
      // clamp the step so a stall never makes the birth jump ahead
      if (last) elapsed += Math.min((now - last) / 1000, 0.05)
      last = now
      draw()
      raf = requestAnimationFrame(frame)
    }
    const sync = () => {
      const run = onScreen && !document.hidden && !reduced
      if (run && !raf) {
        last = 0
        raf = requestAnimationFrame(frame)
      } else if (!run && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }

    const sizeObserver = new ResizeObserver(resize)
    sizeObserver.observe(host)
    const viewObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    })
    viewObserver.observe(host)
    document.addEventListener("visibilitychange", sync)
    resize()
    sync()

    return () => {
      cancelAnimationFrame(raf)
      raf = 0
      sizeObserver.disconnect()
      viewObserver.disconnect()
      document.removeEventListener("visibilitychange", sync)
      cleanupCanvases()
    }
  }, [])

  return <div ref={hostRef} className="absolute inset-0 z-[1] pointer-events-none" aria-hidden="true" />
}
