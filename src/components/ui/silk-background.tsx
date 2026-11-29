"use client"

import { useEffect, useRef } from "react"

/**
 * Welcome-screen background: flowing silk in black and orange.
 *
 * Adapted from "RDS Silk" by om3gaholdings on 21st.dev (made with the 21st.dev Shader Builder).
 * Kept from the original: the silk wave field, its scale, strength, speed and the cursor swirl.
 * Changed for FORGEI: black / bright orange / amber colour bands, a calm dark area behind the white
 * handwriting, a paused state for the exit, a still frame for "reduce motion", and the settings this
 * site does not use are removed.
 *
 * One WebGL canvas that fills its parent. No libraries.
 */

const VERT = `
  attribute vec2 a_position;
  void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`

const FRAG = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec3 u_cursor;   // pointer x, y in -1..1, and presence 0..1

  const vec3 BLACK = vec3(0.031, 0.027, 0.024);
  const vec3 UMBER = vec3(0.150, 0.055, 0.010);
  const vec3 ORANGE = vec3(1.0, 0.373, 0.0);       // #ff5f00, the site's orange
  const vec3 AMBER = vec3(1.0, 0.690, 0.0);        // #ffb000

  void main() {
    float side = min(u_resolution.x, u_resolution.y);
    vec2 screen = (gl_FragCoord.xy - 0.5 * u_resolution) / side;
    vec2 p = screen;

    // the pointer stirs the silk
    if (u_cursor.z > 0.001) {
      vec2 centre = 0.5 * u_cursor.xy * u_resolution / side;
      vec2 delta = p - centre;
      float angle = u_cursor.z * (1.0 - smoothstep(0.0, 0.46, length(delta))) * 1.43;
      float c = cos(angle), s = sin(angle);
      p = centre + mat2(c, -s, s, c) * delta;
    }

    vec2 q = p * 1.28 * 1.6;
    for (float i = 1.0; i < 5.0; i += 1.0) {
      q.x += 0.65 / i * cos(i * 2.4 * q.y + u_time * 0.8 + 707.0);
      q.y += 0.65 / i * cos(i * 1.7 * q.x + u_time * 0.6);
    }
    float x = 0.5 + 0.5 * sin(q.x + q.y);

    // fairly tight steps keep the orange bright and clean instead of fading through brown
    vec3 col = BLACK;
    col = mix(col, UMBER, smoothstep(0.30, 0.56, x));
    col = mix(col, ORANGE, smoothstep(0.58, 0.77, x));
    col = mix(col, AMBER, smoothstep(0.88, 0.99, x));

    // a calm, darker area behind the handwriting so the white letters stay easy to read
    float calm = 1.0 - smoothstep(0.55, 1.35, length(screen / vec2(0.46, 0.23)));
    col = mix(col, BLACK, calm * 0.82);

    gl_FragColor = vec4(col, 1.0);
  }
`

const SPEED = -0.537

export function SilkBackground({ paused = false }: { paused?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  const resumeRef = useRef<() => void>(() => {})

  useEffect(() => {
    if (!paused) resumeRef.current()
  }, [paused])

  useEffect(() => {
    const host = canvasRef.current?.parentElement
    if (!host) return
    // created inside the effect: React StrictMode runs effects twice, and a released context cannot be reused
    const canvas = canvasRef.current!
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false })
    if (!gl) return

    const program = gl.createProgram()!
    const shaders = ([[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const).map(([type, source]) => {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader))
      gl.attachShader(program, shader)
      return shader
    })
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program))
      return
    }
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, "a_position")
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uResolution = gl.getUniformLocation(program, "u_resolution")
    const uTime = gl.getUniformLocation(program, "u_time")
    const uCursor = gl.getUniformLocation(program, "u_cursor")

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const target = { x: 0, y: 0, on: 0 }
    const pointer = { x: 0, y: 0, on: 0 }
    let elapsed = reduced ? 6 : 0
    let last = 0
    let raf = 0

    const draw = () => {
      gl.uniform1f(uTime, elapsed * SPEED)
      gl.uniform3f(uCursor, pointer.x, pointer.y, pointer.on)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const resize = () => {
      const width = Math.max(1, canvas.clientWidth)
      const height = Math.max(1, canvas.clientHeight)
      // sharp on dense screens, but never more than about two million pixels
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const scale = dpr * Math.min(1, Math.sqrt(2_000_000 / (width * height * dpr * dpr)))
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uResolution, canvas.width, canvas.height)
      draw()
    }

    const frame = (now: number) => {
      raf = 0
      if (pausedRef.current || document.hidden) return
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0
      last = now
      elapsed += dt
      const follow = 1 - Math.exp(-12 * dt)
      pointer.x += (target.x - pointer.x) * follow
      pointer.y += (target.y - pointer.y) * follow
      pointer.on += (target.on - pointer.on) * follow
      draw()
      raf = requestAnimationFrame(frame)
    }
    const start = () => {
      if (!raf && !reduced) {
        last = 0
        raf = requestAnimationFrame(frame)
      }
    }
    resumeRef.current = start

    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      const x = ((e.clientX - box.left) / box.width) * 2 - 1
      const y = 1 - ((e.clientY - box.top) / box.height) * 2
      if (target.on === 0 && pointer.on < 0.01) {
        pointer.x = x
        pointer.y = y
      }
      target.x = x
      target.y = y
      target.on = 1
    }
    const leave = () => {
      target.on = 0
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointercancel", leave)
    window.addEventListener("blur", leave)
    document.documentElement.addEventListener("pointerleave", leave)
    document.addEventListener("visibilitychange", start)
    resize()
    start()

    return () => {
      cancelAnimationFrame(raf)
      raf = 0
      observer.disconnect()
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointercancel", leave)
      window.removeEventListener("blur", leave)
      document.documentElement.removeEventListener("pointerleave", leave)
      document.removeEventListener("visibilitychange", start)
      // only delete what this run made; the context itself is reused if the effect runs again
      gl.deleteBuffer(buffer)
      shaders.forEach((shader) => gl.deleteShader(shader))
      gl.deleteProgram(program)
    }
  }, [])

  return <canvas ref={canvasRef} className="block w-full h-full" aria-hidden="true" />
}
