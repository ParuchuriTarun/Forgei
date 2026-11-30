"use client"

import { useEffect, useRef } from "react"

/**
 * "Forge rings": the FORGEI welcome background. An original design for this screen.
 *
 * A sheet of soft black material is sculpted into rings that follow the shape of the handwriting, so
 * "welcome" rests in a calm hollow at the centre. It is neumorphism drawn live: every ring takes its shape
 * only from a soft light and the shadow it casts. Bright flat orange strips are set into the ridges and
 * glide around them.
 *
 *  - the rings rise one after another while the word is being written
 *  - afterwards a slow ripple travels outward through them
 *  - the light follows the pointer, so the shadows turn with it, and ridges swell under it
 *
 * One WebGL canvas, no libraries. Everything is worked out per pixel from the time, so the CPU is idle.
 * "Reduce motion" shows one still frame.
 */

const VERT = `
  attribute vec2 position;
  void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

const FRAG = `
  precision highp float;

  uniform vec2 uRes;        // canvas size in CSS px
  uniform float uScale;     // canvas px per CSS px
  uniform float uTime;
  uniform vec2 uCore;       // calm centre shape: half length of its straight part, radius
  uniform float uSpacing;   // distance between rings
  uniform vec3 uPointer;    // pointer in CSS px from the centre (y down), presence 0..1

  const float TAU = 6.28318530718;
  const vec3 BASE = vec3(0.074);
  const vec3 ORANGE = vec3(1.0, 0.373, 0.0);   // #ff5f00
  const vec3 AMBER = vec3(1.0, 0.69, 0.0);     // #ffb000

  float hash(float n) { return fract(sin(n * 91.37 + 17.1) * 43758.5453); }

  // distance to the rounded shape that holds the handwriting
  float coreDistance(vec2 p) {
    p.x = max(abs(p.x) - uCore.x, 0.0);
    return length(p) - uCore.y;
  }

  // how far ring k has risen: they appear one by one from the centre, with a small overshoot
  float risen(float k) {
    float t = clamp((uTime - 0.15 - k * 0.14) / 0.95, 0.0, 1.0) - 1.0;
    return max(0.0, 1.0 + 2.4 * t * t * t + 1.4 * t * t);
  }

  // height of the sheet, from -0.4 (the hollow) to about 1.5
  float height(vec2 p) {
    float d = coreDistance(p);
    if (d < 0.0) return -0.42 * smoothstep(0.0, -uSpacing * 0.42, d);
    float s = d / uSpacing;
    float k = floor(s);
    float u = s - k;
    float ridge = smoothstep(0.04, 0.34, u) - smoothstep(0.66, 0.96, u);
    float ripple = 0.74 + 0.26 * sin(uTime * 1.45 - k * 0.9);
    vec2 away = p - uPointer.xy;
    float swell = uPointer.z * 0.55 * exp(-dot(away, away) / (uSpacing * uSpacing * 3.2));
    return ridge * risen(k) * (ripple + swell);
  }

  // distance along the edge of ring-shape of radius R, measured from the far right, going clockwise
  float along(vec2 p, float R) {
    float a = uCore.x;
    float total = 4.0 * a + TAU * R;
    if (abs(p.x) <= a) {
      return p.y > 0.0 ? 0.25 * TAU * R + (a - p.x) : 0.75 * TAU * R + 2.0 * a + (p.x + a);
    }
    if (p.x > a) {
      float t = atan(p.y, p.x - a);
      return t >= 0.0 ? t * R : total + t * R;
    }
    float t = atan(p.y, p.x + a);
    if (t < 0.0) t += TAU;
    return t * R + 2.0 * a;
  }

  float ringRadius(float k) { return uCore.y + (k + 0.5) * uSpacing; }
  float ringLength(float k) { return 4.0 * uCore.x + TAU * ringRadius(k); }

  // signed distance to a capsule set along the top of ring k: its middle is at "head" (distance round the ring)
  float capsule(vec2 p, float d, float k, float head, float halfLength, float thick) {
    float total = ringLength(k);
    float gap = abs(mod(along(p, ringRadius(k)) - head + total * 0.5, total) - total * 0.5);
    return length(vec2(max(gap - halfLength, 0.0), d - (k + 0.5) * uSpacing)) - thick;
  }

  void main() {
    vec2 p = vec2(gl_FragCoord.x, uRes.y * uScale - gl_FragCoord.y) / uScale - uRes * 0.5;
    float d = coreDistance(p);
    float here = height(p);

    // the sheet's slope, from its height a step to each side
    float e = 1.3;
    float depth = uSpacing * 0.2;
    vec2 slope = vec2(height(p + vec2(e, 0.0)) - height(p - vec2(e, 0.0)),
                      height(p + vec2(0.0, e)) - height(p - vec2(0.0, e))) / (2.0 * e) * depth;
    vec3 normal = normalize(vec3(-slope, 1.0));

    // light from the top left, turning toward the pointer when there is one
    vec2 resting = normalize(vec2(-0.72, -0.7));
    vec2 toward = length(uPointer.xy) > 1.0 ? normalize(uPointer.xy) : resting;
    vec2 flatLight = normalize(mix(resting, toward, uPointer.z * 0.9) + vec2(0.0001));
    vec3 light = normalize(vec3(flatLight * 0.95, 0.85));
    float shade = dot(normal, light) - light.z;

    // soft shadow: darker where higher ground stands between this spot and the light
    float shadow = 0.0;
    for (int i = 1; i <= 4; i++) {
      float reach = float(i) * uSpacing * 0.085;
      shadow += max(0.0, height(p + flatLight * reach) - here - float(i) * 0.1);
    }
    shadow = clamp(shadow * 0.62, 0.0, 1.0);

    vec3 col = BASE + max(shade, 0.0) * 0.23 + min(shade, 0.0) * 0.11;
    col *= 1.0 - shadow * 0.74;
    col += max(here, 0.0) * 0.012;

    // the outer rings sink back into the dark, so the eye stays with the word (the strips keep their colour)
    col *= 1.0 - 0.45 * smoothstep(0.55, 1.15, length(p / uRes) * 1.5);

    // the strips: only the nearest ring needs testing at any pixel
    float ring = floor(max(d, 0.0) / uSpacing);
    float far = smoothstep(3.0, 10.0, ring);
    if (d > 0.0 && ring < 9.0) {
      float grown = clamp(risen(ring), 0.0, 1.0);
      float thick = uSpacing * 0.105 * grown;
      float dir = mod(ring, 2.0) < 0.5 ? 1.0 : -1.0;
      float speed = dir * (46.0 + hash(ring + 3.0) * 60.0);
      float part = ring < 0.5 ? 0.2 : 0.09 + hash(ring + 11.0) * 0.14;
      float total = ringLength(ring);
      float head = hash(ring + 0.5) * total + uTime * speed;
      float halfLength = total * part * 0.5 * grown;
      vec3 paint = mod(ring, 3.0) > 1.5 ? AMBER : ORANGE;

      // a long strip, and a shorter one on the far side of the same ring
      float painted = min(capsule(p, d, ring, head, halfLength, thick),
                          capsule(p, d, ring, head + total * 0.53, halfLength * 0.42, thick));
      // on every other ring a white bead leads the long strip
      float bead = mod(ring, 2.0) < 0.5
        ? capsule(p, d, ring, head + dir * (halfLength + uSpacing * 0.34), 0.0, thick * 0.74)
        : 1000.0;

      // each strip sits in a shallow seat
      float seat = (1.0 - smoothstep(0.0, uSpacing * 0.11, min(painted, bead))) * grown;
      col *= 1.0 - seat * 0.55;
      col = mix(col, paint, clamp(0.5 - painted * uScale, 0.0, 1.0) * grown * (1.0 - far * 0.45));
      col = mix(col, vec3(1.0), clamp(0.5 - bead * uScale, 0.0, 1.0) * grown * (1.0 - far * 0.5));
    }

    col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
  }
`

export function ForgeRings({ paused = false }: { paused?: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  const resumeRef = useRef<() => void>(() => {})

  useEffect(() => {
    if (!paused) resumeRef.current()
  }, [paused])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    // created inside the effect: React StrictMode runs effects twice, and a released context cannot be reused
    const canvas = document.createElement("canvas")
    canvas.style.cssText = "display:block;width:100%;height:100%"
    host.appendChild(canvas)
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false })
    const discard = () => {
      gl?.getExtension("WEBGL_lose_context")?.loseContext()
      canvas.remove()
    }
    if (!gl) return discard

    const program = gl.createProgram()!
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader))
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program))
      return discard
    }
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, "position")
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const at = (name: string) => gl.getUniformLocation(program, name)
    const u = { res: at("uRes"), scale: at("uScale"), time: at("uTime"), core: at("uCore"), spacing: at("uSpacing"), pointer: at("uPointer") }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const target = { x: 0, y: 0, on: 0 }
    const pointer = { x: 0, y: 0, on: 0 }
    let elapsed = reduced ? 7 : 0
    let last = 0
    let raf = 0
    // pixels per CSS pixel; lowered automatically if the device cannot keep up
    let quality = 1
    let slowFrames = 0

    const draw = () => {
      gl.uniform1f(u.time, elapsed)
      gl.uniform3f(u.pointer, pointer.x, pointer.y, pointer.on)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const resize = () => {
      const width = Math.max(1, host.clientWidth)
      const height = Math.max(1, host.clientHeight)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      // at most about 2.2 million pixels
      const scale = Math.min(dpr, Math.sqrt(2_200_000 / (width * height))) * quality
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      gl.viewport(0, 0, canvas.width, canvas.height)

      // shape the calm centre around the handwriting, whatever size it is on this screen
      const word = document.querySelector("[data-welcome-word]")?.getBoundingClientRect()
      const wordWidth = word?.width || Math.min(width * 0.7, 480)
      const wordHeight = word?.height || wordWidth * 0.26
      const spacing = Math.max(40, Math.min(84, Math.min(width, height) * 0.087))
      const radius = Math.max(wordHeight * 0.82, spacing * 0.9)
      const halfLength = Math.max(0, Math.min(width * 0.5 - radius - 10, wordWidth * 0.52 - radius * 0.45))

      gl.uniform2f(u.res, width, height)
      gl.uniform1f(u.scale, canvas.width / width)
      gl.uniform2f(u.core, halfLength, radius)
      gl.uniform1f(u.spacing, spacing)
      draw()
    }

    const frame = (now: number) => {
      raf = 0
      if (pausedRef.current || document.hidden) return
      const gap = last ? (now - last) / 1000 : 0
      last = now
      const dt = Math.min(gap, 0.05)
      elapsed += dt
      // after the opening, a run of slow frames drops the resolution one step
      if (elapsed > 1.5 && gap > 1 / 40) slowFrames++
      else slowFrames = Math.max(0, slowFrames - 1)
      if (slowFrames > 24 && quality > 0.55) {
        quality *= 0.8
        slowFrames = 0
        resize()
      }
      const follow = 1 - Math.exp(-7 * dt)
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
      const box = host.getBoundingClientRect()
      target.x = e.clientX - box.left - box.width / 2
      target.y = e.clientY - box.top - box.height / 2
      if (pointer.on < 0.01) {
        pointer.x = target.x
        pointer.y = target.y
      }
      target.on = 1
    }
    const leave = () => {
      target.on = 0
    }

    const observer = new ResizeObserver(resize)
    observer.observe(host)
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
      discard()
    }
  }, [])

  return <div ref={hostRef} className="w-full h-full" aria-hidden="true" />
}
