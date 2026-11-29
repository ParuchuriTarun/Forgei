import { useEffect, useRef } from "react"

/**
 * Welcome-screen background.
 *
 * The same wave maths and 2 s harmonic cycle as the previous Three.js version, tinted orange; it is drawn with a few lines of raw WebGL instead of pulling in
 * the whole Three.js library (~700 KB) for one full-screen quad. The only change to the shader source is
 * that the three colour channels are written out explicitly instead of indexing a vec3 inside a loop,
 * which gives identical numbers and avoids a WebGL 1 indexing restriction.
 */
const VERTEX = `
  attribute vec2 position;
  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`

const FRAGMENT = `
  precision highp float;
  uniform vec2 resolution;
  uniform float time;

  void main(void) {
    vec2 uv = (gl_FragCoord.xy * 2.0 - resolution.xy) / min(resolution.x, resolution.y);

    // Exact 2.0-second harmonic cycle with smooth continuous wave propagation
    float t = time * 0.5;
    float lineWidth = 0.0022;
    float len = length(uv);
    float stripe = mod(uv.x + uv.y, 0.18);

    vec3 color = vec3(0.0);
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float k = lineWidth * float(i * i + 1);
      float o = fi * 0.015;
      float w0 = abs(fract(t + o)          * 4.5 - len + stripe);
      float w1 = abs(fract(t + o - 0.015)  * 4.5 - len + stripe);
      float w2 = abs(fract(t + o - 0.030)  * 4.5 - len + stripe);
      color.r += k / max(w0, 0.003);
      color.g += k / max(w1, 0.003);
      color.b += k / max(w2, 0.003);
    }

    // FORGEI palette: the three offset waves become one brightness, drawn in orange on black.
    // The roll-off caps it at a true orange, so overlapping waves can never turn yellow.
    float level = color.r * 0.5 + color.g * 0.32 + color.b * 0.18;
    float lit = 1.0 - exp(-level * 1.15);
    vec3 tinted = vec3(1.0, 0.30 + 0.12 * lit, 0.01) * lit * 0.8;
    gl_FragColor = vec4(tinted, 1.0);
  }
`

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader))
  }
  return shader
}

export function ShaderAnimation({ paused = false }: { paused?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // The canvas is created (and removed) inside the effect, exactly like the old Three.js version did.
    // React StrictMode runs effects twice in development; reusing one canvas whose WebGL context had been
    // released would hand back a dead context, which showed up as a flat grey screen instead of the waves.
    const canvas = document.createElement("canvas")
    canvas.style.cssText = "display:block;width:100%;height:100%"
    container.appendChild(canvas)

    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    })
    if (!gl) {
      container.removeChild(canvas)
      return
    }

    const program = gl.createProgram()!
    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    gl.useProgram(program)

    // One oversized triangle that covers the whole viewport
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, "position")
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uResolution = gl.getUniformLocation(program, "resolution")
    const uTime = gl.getUniformLocation(program, "time")

    // The thin lines scale with the screen, so a slightly lower pixel ratio on very dense displays
    // looks the same while costing far less GPU time.
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = Math.max(1, Math.floor(container.clientWidth * dpr))
      const h = Math.max(1, Math.floor(container.clientHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      gl.viewport(0, 0, w, h)
      gl.uniform2f(uResolution, w, h)
    }
    resize()
    window.addEventListener("resize", resize)

    let raf = 0
    let start = 0
    const frame = (now: number) => {
      // Freeze on the last frame once the welcome starts leaving: no GPU time spent under the fade-out
      if (pausedRef.current) return
      if (!start) start = now
      gl.uniform1f(uTime, (now - start) / 1000)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", resize)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      if (canvas.parentNode === container) container.removeChild(canvas)
    }
  }, [])

  return <div ref={containerRef} className="w-full h-full overflow-hidden" style={{ background: "#000" }} />
}