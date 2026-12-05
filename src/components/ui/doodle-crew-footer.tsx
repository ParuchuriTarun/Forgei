"use client"

import * as React from "react"
import { LETTERS, WORD_WIDTH } from "@/components/ui/wordmark-letters"
import "./doodle-crew-footer.css"

/**
 * Doodle Crew Footer, made for FORGEI.
 *
 * The real Forgei wordmark is stamped across the footer letter by letter, and a crew of hand-drawn
 * characters lives on it. Scrolled into view it plays like a short storyboard: the ground line draws,
 * the letters stamp down, the crew arrives, doodles start to fall, then the line of copy and buttons rise.
 * Then it stays alive: eyes follow the pointer and blink, the lines boil like hand-drawn animation,
 * letters wobble on hover, a character hops and talks when clicked, and doodles scatter and pop.
 *
 * Only React is needed. The loop sleeps while the footer is off screen, and "reduce motion" shows a still scene.
 */

// ── pure helpers ────────────────────────────────────────────────────────────
/** A small deterministic hash in [0, 1), so every render lays the scene out the same way */
export const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}
export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v)

/** Where a pupil sits in its eye: aimed at the target, never past `max`, easing off when the target is close */
export const lookAt = (ex: number, ey: number, tx: number, ty: number, max: number, reach: number) => {
  const dx = tx - ex
  const dy = ty - ey
  const d = Math.hypot(dx, dy)
  if (!Number.isFinite(d) || d < 1e-6 || max <= 0) return { x: 0, y: 0 }
  const k = (max * Math.min(1, d / Math.max(1e-6, reach))) / d
  return { x: dx * k, y: dy * k }
}

export type Floater = { x: number; y: number; vx: number; vy: number; rot: number; vr: number; fall: number; phase: number; pop: number }

/** One step of a doodle's drift: it falls and sways, the pointer pushes it away, and it wraps around the box */
export const stepFloater = (f: Floater, dt: number, t: number, w: number, h: number, px: number, py: number, radius: number, rand: () => number) => {
  const step = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.05)
  const m = 40
  if (f.pop > 0) {
    f.pop -= step
    if (f.pop <= 0) {
      f.pop = 0
      f.x = rand() * w
      f.y = -m
      f.vx = 0
      f.vy = f.fall
    }
    return f
  }
  const sway = Math.sin(t * 0.7 + f.phase) * 14
  if (Number.isFinite(px) && Number.isFinite(py) && radius > 0) {
    const dx = f.x - px
    const dy = f.y - py
    const d = Math.hypot(dx, dy)
    if (d < radius && d > 0.01) {
      const k = (1 - d / radius) * (1 - d / radius) * 2400
      f.vx += (dx / d) * k * step
      f.vy += (dy / d) * k * step
      f.vr += (dx > 0 ? 1 : -1) * k * 0.004 * step
    }
  }
  const ease = Math.min(1, step * 2.4)
  f.vx += (sway - f.vx) * ease
  f.vy += (f.fall - f.vy) * ease
  f.vr += (Math.sin(f.phase * 3) * 18 - f.vr) * Math.min(1, step * 0.8)
  f.x += f.vx * step
  f.y += f.vy * step
  f.rot = (f.rot + f.vr * step) % 360
  if (f.y > h + m) {
    f.y = -m
    f.x = rand() * w
  } else if (f.y < -m * 3) f.y = h + m
  if (f.x < -m) f.x = w + m
  else if (f.x > w + m) f.x = -m
  return f
}

/** Storyboard timing, in ms from the moment the footer comes into view */
export const timeline = (letters: number, crew: number, words: number, actions: number) => {
  const letter = (i: number) => 160 + i * 90
  const crewStart = letter(Math.max(0, letters - 1)) + 420
  const member = (j: number) => crewStart + j * 130
  const doodles = crewStart + Math.max(0, crew - 1) * 65
  const word = (k: number) => crewStart + 260 + k * 45
  const action = (k: number) => word(words) + 120 + k * 110
  return { ground: 60, letter, member, doodles, word, action, actionCount: actions }
}

// ── types ───────────────────────────────────────────────────────────────────
export type CrewKind = "yeti" | "kid" | "bird" | "cat" | "ghost" | "mushroom"
export type DoodleKind = "flame" | "star" | "heart" | "bolt" | "sparkle" | "spiral" | "plane" | "hammer"
type Seat = "front" | "top" | "behind"

export interface CrewMember {
  kind: CrewKind
  /** Position in the wordmark's own pixel space */
  x: number
  /** Top edge of the letter for `top` and `behind` seats; ignored for `front` */
  y?: number
  seat: Seat
  scale?: number
  flip?: boolean
  name: string
  says: string
}
export interface FooterLink { label: string; onSelect?: () => void }
export interface FooterColumn { title: string; links: FooterLink[] }
export interface FooterAction { label: string; icon?: DoodleKind; variant?: "solid" | "outline"; onClick: () => void }

export interface DoodleCrewFooterProps {
  blurb: string
  tagline: string
  columns: FooterColumn[]
  actions: FooterAction[]
  copyright: string
  crew?: CrewMember[]
  doodles?: DoodleKind[]
  doodleCount?: number
  interactive?: boolean
  className?: string
}

/** The ground line, in wordmark pixels (just under the lowest letter) */
const GROUND = 628
/** Crew drawing units → wordmark pixels */
const UNIT = 1.5

const DEFAULT_CREW: CrewMember[] = [
  { kind: "yeti", x: 318, seat: "front", name: "Bruno", says: "I guard the source code." },
  { kind: "bird", x: 415, y: 203, seat: "top", name: "Pip", says: "Zero telemetry. I checked." },
  { kind: "ghost", x: 690, y: 220, seat: "behind", name: "Boo", says: "Boo! No hidden code here." },
  { kind: "mushroom", x: 652, seat: "front", scale: 0.95, name: "Morel", says: "Small, fast, native." },
  { kind: "kid", x: 1155, y: 206, seat: "top", name: "Juno", says: "Best seat in the forge." },
  { kind: "cat", x: 1490, seat: "front", flip: true, name: "Patch", says: "Own your tools." },
]

const DEFAULT_DOODLES: DoodleKind[] = ["flame", "hammer", "star", "flame", "heart", "bolt", "sparkle", "spiral"]

// ── the crew's drawings: base centre at (0, 0), up is negative ──────────────
type Eye = { x: number; y: number; r: number; pupil: number; max: number }
type Art = { k: number; box: { l: number; r: number; t: number; b: number }; eyes: Eye[]; body: (hatch: string) => React.ReactNode; front?: () => React.ReactNode; idle?: string }

const ART: Record<CrewKind, Art> = {
  yeti: {
    k: 1,
    box: { l: -72, r: 60, t: -140, b: 6 },
    eyes: [{ x: -15, y: -86, r: 8, pupil: 3.6, max: 3.6 }, { x: 13, y: -88, r: 8, pupil: 3.6, max: 3.6 }],
    body: (hatch) => (
      <>
        <ellipse className="dcf-shadow" cx="0" cy="2" rx="54" ry="5" />
        <path d="M-40 -92 C-62 -92 -70 -76 -68 -56 L-66 -30 C-64 -18 -54 -16 -44 -20 Z" />
        <path d="M-40 -92 C-62 -92 -70 -76 -68 -56 L-66 -30 C-64 -18 -54 -16 -44 -20 Z" fill={hatch} stroke="none" />
        <path className="n" d="M-67 -64 C-58 -59 -50 -59 -43 -64" />
        <path className="a" d="M-30 -104 C-40 -112 -44 -124 -40 -138 C-32 -129 -22 -122 -13 -114 Z" />
        <path className="a" d="M18 -114 C26 -124 36 -130 47 -133 C45 -120 41 -110 32 -101 Z" />
        <path d="M-44 -2 C-54 -28 -54 -66 -42 -90 C-32 -110 -14 -118 2 -118 C22 -118 40 -108 48 -88 C58 -64 58 -28 48 -2 C30 4 -26 4 -44 -2 Z" />
        <path d="M40 -96 C54 -66 54 -30 46 -4 C40 -2 34 -1 30 0 C40 -30 42 -64 33 -101 Z" fill={hatch} stroke="none" />
        <path className="n" d="M-7 -117 C-5 -126 1 -128 3 -120 C5 -127 11 -126 11 -116" />
        <path className="n thin" d="M-14 -24 l-3 4 M8 -40 l3 4 M14 -46 l3 3 M20 -30 l3 3" />
        <path className="n" d="M-48 -62 C-22 -50 10 -32 49 -26 M-50 -52 C-24 -40 8 -22 49 -16" />
        <path d="M-46 -60 C-62 -50 -63 -29 -51 -19 C-45 -15 -38 -19 -40 -28 C-43 -36 -40 -46 -36 -52" />
        <path d="M46 -58 C61 -46 61 -26 51 -18 C45 -14 38 -18 40 -26 C43 -34 41 -44 37 -50" />
        <path d="M-37 -2 C-41 -14 -23 -19 -16 -7 C-14 0 -26 4 -37 -2 Z" />
        <path d="M37 -2 C41 -14 23 -19 16 -7 C14 0 26 4 37 -2 Z" />
        <path className="n" d="M-23 -98 L-9 -96 M6 -98 L20 -100" />
        <path className="n" d="M-12 -70 C-6 -64 6 -64 12 -71" />
        <path d="M3 -66.5 L5.5 -60 L8 -67.5 Z" />
      </>
    ),
  },
  kid: {
    k: 1.28,
    box: { l: -30, r: 30, t: -88, b: 42 },
    eyes: [{ x: -6, y: -58, r: 0, pupil: 2.5, max: 1.8 }, { x: 6.5, y: -58, r: 0, pupil: 2.5, max: 1.8 }],
    body: (hatch) => (
      <>
        <path d="M-15 -6 L-3 -6 C-3 8 -5 20 -6 30 L-15 30 C-15 18 -16 6 -15 -6 Z" />
        <path d="M3 -6 L15 -6 C17 6 19 16 22 27 L12 30 C10 18 6 6 3 -6 Z" />
        <path d="M3 -6 L15 -6 C17 6 19 16 22 27 L12 30 C10 18 6 6 3 -6 Z" fill={hatch} stroke="none" />
        <path className="k" d="M-17 30 C-20 34 -20 40 -14 41 L-2 41 C2 40 0 34 -5 30 Z" />
        <path className="k" d="M11 29 C8 34 10 40 16 40 L26 38 C29 36 27 30 22 27 Z" />
        <path d="M-20 -4 C-22 -20 -18 -38 -10 -44 L10 -44 C18 -38 22 -20 20 -4 Z" />
        <path className="n thick stripe" d="M-19.5 -14 L19.5 -14 M-18.5 -26 L18.5 -26 M-14 -36 L14 -36" />
        <path className="n" d="M-18 -36 C-28 -28 -30 -14 -26 -5" />
        <circle cx="-26" cy="-3" r="4" />
        <path className="n" d="M18 -36 C27 -30 30 -18 28 -7" />
        <circle cx="28" cy="-4" r="4" />
        <circle cx="-17" cy="-58" r="4" />
        <circle cx="17" cy="-58" r="4" />
        <circle cx="0" cy="-60" r="17" />
        <path className="n" d="M-5 -50 C-2 -47 2 -47 5 -50" />
        <path className="a" d="M-15 -70 C-14 -87 14 -87 15 -70 Z" />
        <path className="a" d="M-27 -68 C-16 -75 16 -75 27 -68 C18 -63 -18 -63 -27 -68 Z" />
      </>
    ),
  },
  bird: {
    k: 1.22,
    box: { l: -34, r: 30, t: -62, b: 2 },
    eyes: [{ x: 3, y: -30, r: 4.6, pupil: 2.3, max: 2 }, { x: 12, y: -31, r: 4.6, pupil: 2.3, max: 2 }],
    idle: "dcf-peck",
    body: (hatch) => (
      <>
        <path className="n" d="M-5 0 L-5 -7 M-9 0 L-1 0 M5 0 L5 -7 M1 0 L9 0" />
        <path d="M-17 -16 C-26 -18 -31 -14 -33 -9 C-26 -10 -20 -8 -15 -10 Z" />
        <path d="M-18 -14 C-20 -30 -10 -40 2 -40 C16 -40 22 -28 20 -16 C18 -6 8 -4 0 -4 C-10 -4 -17 -8 -18 -14 Z" />
        <path d="M-11 -25 C-3 -26 1 -18 -3 -13 C-9 -12 -15 -17 -11 -25 Z" fill={hatch} />
        <path className="a" d="M19 -30 L29 -27 L19 -23 Z" />
        <path className="a" d="M-3 -38 L4 -59 L12 -37 Z" />
        <circle cx="4" cy="-60" r="2.8" />
      </>
    ),
  },
  cat: {
    k: 1.06,
    box: { l: -30, r: 52, t: -110, b: 4 },
    eyes: [{ x: 10, y: -76, r: 6, pupil: 2.8, max: 2.6 }],
    body: (hatch) => (
      <>
        <ellipse className="dcf-shadow" cx="4" cy="2" rx="32" ry="4" />
        <g className="dcf-tail">
          <path d="M18 -4 C42 -4 52 -24 46 -44 C44 -51 36 -53 34 -46 C40 -30 34 -16 16 -14 Z" />
          <path className="n thin" d="M40 -16 l5 4 M45 -30 l6 1 M43 -42 l6 -3" />
        </g>
        <path d="M-22 0 C-28 -18 -24 -42 -14 -52 L14 -52 C24 -42 28 -18 22 0 C10 3 -10 3 -22 0 Z" />
        <path d="M14 -46 C24 -36 26 -16 22 0 C18 1 14 2 12 2 C16 -14 16 -32 10 -46 Z" fill={hatch} stroke="none" />
        <path className="n" d="M-8 -30 L-9 -1 M8 -30 L9 -1" />
        <path d="M-16 1 C-16 -5 -3 -5 -3 1 Z M3 1 C3 -5 16 -5 16 1 Z" />
        <path className="a" d="M-18 -55 C-6 -49 6 -49 18 -55 L17 -46 C6 -40 -6 -40 -17 -46 Z" />
        <path className="a" d="M9 -45 L18 -32 L6 -37 Z" />
        <path d="M-22 -86 L-25 -107 L-7 -96 Z" />
        <path d="M8 -96 L23 -108 L22 -86 Z" />
        <path d="M-26 -70 C-28 -88 -16 -98 0 -98 C16 -98 28 -88 26 -70 C24 -56 12 -50 0 -50 C-12 -50 -24 -56 -26 -70 Z" />
        <path className="n" d="M-26 -80 C-14 -83 4 -87 25 -93" />
        <ellipse className="k" cx="-10" cy="-76" rx="7.5" ry="6.5" />
        <path className="k" d="M-2.5 -68 L2.5 -68 L0 -64.5 Z" />
        <path className="n" d="M0 -64.5 C-1 -60.5 -5 -60.5 -6 -62.5 M0 -64.5 C1 -60.5 5 -60.5 6 -62.5" />
        <path className="n thin" d="M-15 -66 L-29 -68 M-15 -63 L-28 -59 M15 -66 L29 -68 M15 -63 L28 -59" />
      </>
    ),
  },
  ghost: {
    k: 1.3,
    box: { l: -26, r: 26, t: -70, b: 0 },
    eyes: [{ x: -8, y: -44, r: 6.5, pupil: 3.2, max: 3 }, { x: 9, y: -44, r: 6.5, pupil: 3.2, max: 3 }],
    idle: "dcf-bob",
    body: (hatch) => (
      <>
        <path d="M-23 -14 L-23 -40 C-23 -59 -12 -67 0 -67 C12 -67 23 -59 23 -40 L23 -14 C12 -10 -12 -10 -23 -14 Z" />
        <path d="M13 -61 C21 -54 23 -46 23 -36 L23 -15 L15 -13 L15 -36 C15 -46 15 -54 13 -61 Z" fill={hatch} stroke="none" />
        <path className="k" d="M-5 -33 C-3 -27 4 -27 6 -33 Z" />
      </>
    ),
    front: () => (
      <>
        <path d="M-25 -32 C-27 -38 -21 -42 -17 -38 C-15 -42 -10 -41 -10 -36 L-11 -30 C-15 -28 -22 -28 -25 -32 Z" />
        <path d="M25 -32 C27 -38 21 -42 17 -38 C15 -42 10 -41 10 -36 L11 -30 C15 -28 22 -28 25 -32 Z" />
      </>
    ),
  },
  mushroom: {
    k: 1.12,
    box: { l: -27, r: 27, t: -56, b: 4 },
    eyes: [{ x: -4.5, y: -16, r: 0, pupil: 1.9, max: 1.3 }, { x: 4.5, y: -16, r: 0, pupil: 1.9, max: 1.3 }],
    idle: "dcf-sway",
    body: (hatch) => (
      <>
        <ellipse className="dcf-shadow" cx="0" cy="2" rx="18" ry="3" />
        <path className="n" d="M-10 -15 L-17 -9 M10 -15 L17 -11" />
        <path d="M-10 0 C-12 -10 -10 -22 -8 -28 L8 -28 C10 -22 12 -10 10 0 C4 2 -4 2 -10 0 Z" />
        <path d="M5 -27 C9 -20 11 -10 10 0 C8 1 6 1.5 4 1.5 C6 -8 6 -18 2 -27 Z" fill={hatch} stroke="none" />
        <path className="a" d="M-25 -28 C-27 -45 -12 -55 0 -55 C12 -55 27 -45 25 -28 C14 -23 -14 -23 -25 -28 Z" />
        <circle cx="-12" cy="-40" r="4.2" />
        <circle cx="6" cy="-46" r="3.4" />
        <circle cx="15" cy="-34" r="3" />
        <path className="n" d="M-2 -10 C-1 -8 1 -8 2 -10" />
      </>
    ),
  },
}

/** Each doodle sits in a 32-unit box centred on (0, 0), in flat bright colours */
export const Doodle = ({ kind }: { kind: DoodleKind }) => {
  const orange = "#ff5f00"
  const gold = "#ffb000"
  switch (kind) {
    case "flame":
      return (
        <>
          <path fill={orange} d="M0 14 C-9 14 -12 6 -10 0 C-8 -5 -4 -6 -4 -12 C1 -9 3 -5 2 -1 C4 -3 5 -6 5 -8 C10 -3 11 4 8 9 C6 12 3 14 0 14 Z" />
          <path fill={gold} d="M0 11.5 C-4 11.5 -6 8 -5 5 C-4 2 -1 1 -1 -3 C2 -1 4 3 3 6 C4 5 5 4 5 3 C7 6 5 11.5 0 11.5 Z" />
        </>
      )
    case "hammer":
      return (
        <>
          <path fill={orange} d="M-2.4 -3 L2.4 -3 L3 13 L-3 13 Z" />
          <path fill="#ffffff" d="M-12 -12 L8 -12 L13 -9 L13 -4 L8 -3 L-12 -3 Z" />
        </>
      )
    case "star":
      return <path fill={gold} d="M0 -13 L3.6 -4.4 L13 -4 L5.8 2.2 L8.2 12 L0 6.6 L-8.2 12 L-5.8 2.2 L-13 -4 L-3.6 -4.4 Z" />
    case "heart":
      return <path fill={orange} d="M0 11 C-6 6 -13 1 -13 -5 C-13 -10 -8 -13 -4 -11 C-2 -10 -1 -8 0 -6 C1 -8 2 -10 4 -11 C8 -13 13 -10 13 -5 C13 1 6 6 0 11 Z" />
    case "bolt":
      return <path fill={gold} d="M3 -14 L-8 2 L-1 2 L-4 14 L8 -3 L1 -3 Z" />
    case "sparkle":
      return <path fill="#ffffff" d="M0 -13 C1 -4 4 -1 13 0 C4 1 1 4 0 13 C-1 4 -4 1 -13 0 C-4 -1 -1 -4 0 -13 Z" />
    case "spiral":
      return <path fill="none" stroke="#ff7a1a" d="M0 0 C2 -2 4 0 3 3 C1 6 -4 5 -5 1 C-6 -4 -1 -8 4 -7 C9 -5 10 2 7 6" />
    case "plane":
      return (
        <>
          <path fill="#ffffff" d="M-13 -1 L13 -10 L4 12 L0 3 Z" />
          <path fill="none" d="M0 3 L13 -10 M0 3 L-2 9 L2 5" />
        </>
      )
  }
}

const useIso = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

export default function DoodleCrewFooter({
  blurb,
  tagline,
  columns,
  actions,
  copyright,
  crew = DEFAULT_CREW,
  doodles = DEFAULT_DOODLES,
  doodleCount = 12,
  interactive = true,
  className,
}: DoodleCrewFooterProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const rootRef = React.useRef<HTMLElement | null>(null)
  const svgRef = React.useRef<SVGSVGElement | null>(null)
  const worldRef = React.useRef<HTMLDivElement | null>(null)
  const boilRefs = React.useRef<(SVGGElement | null)[]>([])
  const eyeRefs = React.useRef<{ blink: SVGGElement | null; pupil: SVGGElement | null }[][]>([])
  const doodleRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const [play, setPlay] = React.useState(false)
  const [reduced, setReduced] = React.useState(false)
  const [talking, setTalking] = React.useState(-1)
  const [hopping, setHopping] = React.useState(-1)
  const talkTimer = React.useRef(0)

  const placed = React.useMemo(
    () =>
      crew.map((m, i) => {
        const art = ART[m.kind]
        const scale = UNIT * art.k * (m.scale ?? 1)
        const y = m.seat === "front" ? GROUND : m.seat === "top" ? (m.y ?? 205) : (m.y ?? 205) + 30 * scale
        return { i, m, art, seat: m.seat, scale, x: m.x, y, flip: m.flip ? -1 : 1 }
      }),
    [crew],
  )

  // the viewBox hugs the word, the crew and the ground
  const view = React.useMemo(() => {
    let l = 0
    let r = WORD_WIDTH
    let t = 0
    let b = GROUND + 30
    for (const p of placed) {
      const bx = p.flip > 0 ? [p.art.box.l, p.art.box.r] : [-p.art.box.r, -p.art.box.l]
      l = Math.min(l, p.x + bx[0] * p.scale)
      r = Math.max(r, p.x + bx[1] * p.scale)
      t = Math.min(t, p.y + p.art.box.t * p.scale)
      b = Math.max(b, p.y + p.art.box.b * p.scale)
    }
    const pad = 28
    return { x: l - pad, y: t - pad, w: r - l + pad * 2, h: b - t + pad * 2 }
  }, [placed])

  const words = tagline.split(/\s+/).filter(Boolean)
  const tl = timeline(LETTERS.length, placed.length, words.length, actions.length)

  const ground = React.useMemo(() => {
    const x0 = view.x + 8
    const x1 = view.x + view.w - 8
    let d = `M${x0} ${GROUND}`
    const n = 14
    for (let k = 1; k <= n; k++) {
      const x = x0 + ((x1 - x0) * k) / n
      d += ` Q${x - (x1 - x0) / n / 2} ${GROUND + (hash(k * 3.1) - 0.5) * 9} ${x} ${GROUND + (hash(k * 7.7) - 0.5) * 4}`
    }
    let tufts = ""
    for (let k = 0; k < 22; k++) {
      const x = x0 + 30 + hash(k * 11.3) * (x1 - x0 - 60)
      const s = 1.2 + hash(k * 5.9)
      tufts += `M${x} ${GROUND} l${2 * s} ${-9 * s} M${x + 3 * s} ${GROUND} l${s} ${-12 * s} M${x + 6 * s} ${GROUND} l${-s} ${-7 * s} `
    }
    return { d, tufts }
  }, [view])

  const doodleList = React.useMemo(
    () => Array.from({ length: doodles.length ? clamp(doodleCount, 0, 40) : 0 }, (_, k) => ({ kind: doodles[k % doodles.length], size: 22 + hash(k * 4.7) * 14 })),
    [doodles, doodleCount],
  )

  const sim = React.useRef({
    floaters: [] as Floater[],
    w: 0,
    h: 0,
    px: NaN,
    py: NaN,
    inside: false,
    visible: false,
    gaze: [] as { tx: number; ty: number; next: number; blinkAt: number; blink: number; o: { x: number; y: number }[] }[],
    seed: 1,
    start: 0,
  })

  const paintDoodles = React.useCallback(() => {
    const s = sim.current
    const k = clamp(s.w / 1100, 0.5, 1)
    s.floaters.forEach((f, i) => {
      const el = doodleRefs.current[i]
      if (!el) return
      let sc = k
      let op = 1
      if (f.pop > 0) {
        const age = 1.4 - f.pop
        sc = k * (1 + Math.min(1, age / 0.3) * 0.7)
        op = Math.max(0, 1 - age / 0.3)
      }
      el.style.transform = `translate3d(${f.x.toFixed(1)}px,${f.y.toFixed(1)}px,0) rotate(${f.rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`
      el.style.opacity = String(op)
    })
  }, [])

  useIso(() => {
    const el = worldRef.current
    if (!el) return
    const s = sim.current
    const size = () => {
      const r = el.getBoundingClientRect()
      const ow = s.w
      const oh = s.h
      s.w = r.width
      s.h = r.height
      if (s.floaters.length !== doodleList.length || !ow) {
        s.floaters = doodleList.map((_, k) => ({
          x: (0.04 + 0.92 * ((k + hash(k * 9.1) * 0.8) / Math.max(1, doodleList.length))) * r.width,
          y: (0.02 + hash(k * 3.3) * 0.5) * r.height,
          vx: 0,
          vy: 0,
          rot: (hash(k * 1.7) - 0.5) * 50,
          vr: (hash(k * 6.1) - 0.5) * 30,
          fall: 9 + hash(k * 2.9) * 16,
          phase: hash(k * 8.3) * Math.PI * 2,
          pop: 0,
        }))
      } else if (oh) {
        for (const f of s.floaters) {
          f.x *= r.width / ow
          f.y *= r.height / oh
        }
      }
      paintDoodles()
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(el)
    return () => ro.disconnect()
  }, [doodleList, paintDoodles])

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const on = () => setReduced(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])

  // the storyboard starts when the footer comes into view; the loop sleeps off screen
  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          sim.current.visible = e.isIntersecting
          if (e.isIntersecting && e.intersectionRatio > 0.12) {
            if (!sim.current.start) sim.current.start = performance.now()
            setPlay(true)
          }
        }
      },
      { threshold: [0, 0.14, 0.3] },
    )
    io.observe(root)
    return () => io.disconnect()
  }, [])

  // eyes, blinks, doodles and line boil
  React.useEffect(() => {
    const s = sim.current
    let raf = 0
    let last = performance.now()
    let boilAt = 0
    let boil = 0
    // the filter redraws every character eight times a second: too heavy for most phones
    const touchScreen = window.matchMedia("(pointer: coarse)").matches
    const rand = () => {
      s.seed = (s.seed * 16807) % 2147483647
      return s.seed / 2147483647
    }
    const svgPoint = (svg: SVGSVGElement, cx: number, cy: number) => {
      const m = svg.getScreenCTM()
      if (!m) return null
      const inv = m.inverse()
      return { x: inv.a * cx + inv.c * cy + inv.e, y: inv.b * cx + inv.d * cy + inv.f }
    }
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!s.visible || document.hidden) {
        last = now
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = now / 1000
      const svg = svgRef.current
      const target = svg && s.inside && interactive ? svgPoint(svg, s.px, s.py) : null

      placed.forEach((p, c) => {
        const g = (s.gaze[c] ||= { tx: p.x, ty: p.y, next: 0, blinkAt: t + 1 + hash(c * 3.7) * 3, blink: 0, o: [] })
        if (!target && t > g.next) {
          // idle: glance around, now and then at a neighbour
          const other = placed[(c + 1 + Math.floor(rand() * Math.max(1, placed.length - 1))) % placed.length]
          const atFriend = rand() < 0.45
          g.tx = atFriend ? other.x : p.x + (rand() - 0.5) * 900
          g.ty = atFriend ? other.y - 60 * other.scale : p.y - 80 * p.scale + (rand() - 0.5) * 500
          g.next = t + 1.4 + rand() * 2.6
        }
        if (t > g.blinkAt) {
          g.blink = 0.16
          g.blinkAt = t + 2.2 + rand() * 4
        }
        g.blink = Math.max(0, g.blink - dt)
        const lid = g.blink > 0 ? 0.12 + (Math.abs(g.blink - 0.08) / 0.08) * 0.88 : 1
        p.art.eyes.forEach((eye, e) => {
          const ref = eyeRefs.current[c]?.[e]
          if (!ref) return
          const o = lookAt(p.x + eye.x * p.scale * p.flip, p.y + eye.y * p.scale, target ? target.x : g.tx, target ? target.y : g.ty, eye.max, 220)
          const prev = (g.o[e] ||= { x: 0, y: 0 })
          const ease = Math.min(1, dt * (target ? 14 : 6))
          prev.x += (o.x * p.flip - prev.x) * ease
          prev.y += (o.y - prev.y) * ease
          ref.pupil?.setAttribute("transform", `translate(${prev.x.toFixed(2)} ${prev.y.toFixed(2)})`)
          ref.blink?.setAttribute("transform", `translate(0 ${(eye.y * (1 - lid)).toFixed(2)}) scale(1 ${lid.toFixed(3)})`)
        })
      })

      const world = worldRef.current
      if (world && s.floaters.length && !reduced && s.start && now - s.start > tl.doodles) {
        const r = world.getBoundingClientRect()
        const px = s.inside && interactive ? s.px - r.left : NaN
        const py = s.inside && interactive ? s.py - r.top : NaN
        for (const f of s.floaters) stepFloater(f, dt, t, s.w, s.h, px, py, 110, rand)
        paintDoodles()
      }

      // line boil: three hand-drawn takes swapped at 8 fps
      if (!reduced && !touchScreen && now - boilAt > 125) {
        boilAt = now
        boil = (boil + 1) % 3
        for (const el of boilRefs.current) el?.setAttribute("filter", `url(#${uid}-boil${boil})`)
      }
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [placed, reduced, interactive, uid, tl.doodles, paintDoodles])

  React.useEffect(() => () => window.clearTimeout(talkTimer.current), [])

  const track = (e: React.PointerEvent) => {
    sim.current.px = e.clientX
    sim.current.py = e.clientY
    sim.current.inside = true
  }
  const poke = (c: number) => {
    if (!interactive) return
    setTalking(c)
    setHopping(-1)
    requestAnimationFrame(() => setHopping(c))
    window.clearTimeout(talkTimer.current)
    talkTimer.current = window.setTimeout(() => {
      setTalking(-1)
      setHopping(-1)
    }, 2600)
  }
  const popDoodle = (k: number) => {
    const f = sim.current.floaters[k]
    if (interactive && f && f.pop <= 0) {
      f.pop = 1.4
      paintDoodles()
    }
  }

  const hatch = `url(#${uid}-hatch)`
  const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties
  const pct = (v: number, base: number, span: number) => `${(((v - base) / span) * 100).toFixed(3)}%`

  const renderCrew = (p: (typeof placed)[number], part: "body" | "front") => (
    <g key={p.m.name + part} transform={`translate(${p.x} ${p.y}) scale(${p.scale * p.flip} ${p.scale})`}>
      <g className={`dcf-arrive dcf-arrive-${p.seat}`} style={delay(tl.member(p.i))}>
        <g className={"dcf-hopper" + (hopping === p.i ? " is-hop" : "")}>
          <g className={"dcf-art" + (p.art.idle ? ` ${p.art.idle}` : "")}>
            {part === "front" ? (
              p.art.front?.()
            ) : (
              <>
                {p.art.body(hatch)}
                {p.art.eyes.map((eye, e) => (
                  <g
                    key={e}
                    ref={(el) => {
                      ;(eyeRefs.current[p.i] ||= [])[e] = { pupil: eyeRefs.current[p.i]?.[e]?.pupil ?? null, blink: el }
                    }}
                  >
                    {eye.r > 0 && <circle cx={eye.x} cy={eye.y} r={eye.r} />}
                    <g
                      ref={(el) => {
                        ;(eyeRefs.current[p.i] ||= [])[e] = { blink: eyeRefs.current[p.i]?.[e]?.blink ?? null, pupil: el }
                      }}
                    >
                      <circle className="k" cx={eye.x} cy={eye.y} r={eye.pupil} />
                      <circle className="dcf-glint" cx={eye.x + eye.pupil * 0.35} cy={eye.y - eye.pupil * 0.4} r={eye.pupil * 0.32} />
                    </g>
                  </g>
                ))}
              </>
            )}
          </g>
        </g>
      </g>
    </g>
  )

  return (
    <footer
      ref={rootRef}
      className={"dcf" + (className ? ` ${className}` : "")}
      data-play={play || reduced ? "1" : "0"}
      onPointerMove={track}
      onPointerDown={track}
      onPointerLeave={() => {
        sim.current.inside = false
      }}
    >
      <div className="dcf-top dcf-rise" style={delay(0)}>
        <p className="dcf-blurb">{blurb}</p>
        <nav className="dcf-cols" aria-label="Footer">
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="dcf-coltitle">{col.title}</h3>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.onSelect ? (
                      <button type="button" className="dcf-link" onClick={l.onSelect}>
                        {l.label}
                        <svg className="dcf-squiggle" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
                          <path pathLength={1} d="M1 5 C10 1 16 7 25 4 S40 1 50 4 S66 7 75 4 S90 1 99 4" />
                        </svg>
                      </button>
                    ) : (
                      <span className="dcf-link">{l.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="dcf-world" ref={worldRef}>
        <div className="dcf-stage">
          <svg ref={svgRef} className="dcf-svg" viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} role="group" aria-label="Forgei, meet the crew">
            <defs>
              <pattern id={`${uid}-hatch`} width="4.6" height="4.6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
                <line x1="0" y1="0" x2="0" y2="4.6" stroke="#ff5f00" strokeWidth="1.4" />
              </pattern>
              {[0, 1, 2].map((k) => (
                <filter key={k} id={`${uid}-boil${k}`} x="-10%" y="-10%" width="120%" height="120%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.024" numOctaves="2" seed={k * 7 + 3} result="n" />
                  <feDisplacementMap in="SourceGraphic" in2="n" scale="3.8" xChannelSelector="R" yChannelSelector="G" />
                </filter>
              ))}
            </defs>

            <g ref={(el) => void (boilRefs.current[0] = el)}>
              <g className="dcf-ground">
                <path className="dcf-draw" pathLength={1} d={ground.d} style={delay(tl.ground)} />
                <path className="dcf-tufts dcf-fade" d={ground.tufts} style={delay(tl.ground + 500)} />
              </g>
              {placed.filter((p) => p.seat === "behind").map((p) => renderCrew(p, "body"))}
            </g>

            {LETTERS.map((l, i) => (
              <g key={l.key} className="dcf-letter" style={{ ...delay(tl.letter(i)), "--r": `${((hash(i * 2.3) - 0.5) * 9).toFixed(2)}deg` } as React.CSSProperties}>
                <g className="dcf-glyph">
                  <image href={l.src} x={l.x} y={l.y} width={l.w} height={l.h} />
                </g>
                <path className="dcf-dust" d={`M${l.x - 6} ${l.y + l.h} l-26 -9 M${l.x - 2} ${l.y + l.h - 18} l-20 -20 M${l.x + l.w + 6} ${l.y + l.h} l26 -9 M${l.x + l.w + 2} ${l.y + l.h - 18} l20 -20`} />
              </g>
            ))}

            <g ref={(el) => void (boilRefs.current[1] = el)}>
              {placed.filter((p) => p.seat === "behind").map((p) => renderCrew(p, "front"))}
              {placed.filter((p) => p.seat !== "behind").map((p) => renderCrew(p, "body"))}
            </g>

            {interactive &&
              placed.map((p) => {
                const bx = p.flip > 0 ? [p.art.box.l, p.art.box.r] : [-p.art.box.r, -p.art.box.l]
                const bottom = p.seat === "behind" ? -30 : p.art.box.b
                return (
                  <rect
                    key={"hit" + p.m.name}
                    className="dcf-hit"
                    x={p.x + bx[0] * p.scale}
                    y={p.y + p.art.box.t * p.scale}
                    width={(bx[1] - bx[0]) * p.scale}
                    height={(bottom - p.art.box.t) * p.scale}
                    rx={18}
                    role="button"
                    tabIndex={0}
                    aria-label={`${p.m.name}: ${p.m.says}`}
                    onClick={() => poke(p.i)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        poke(p.i)
                      }
                    }}
                  />
                )
              })}
          </svg>

          <div className="dcf-bubbles" aria-live="polite">
            {placed.map((p) =>
              talking === p.i ? (
                <div
                  key={p.m.name}
                  className={"dcf-bubble" + (p.x > view.x + view.w * 0.72 ? " is-left" : p.x < view.x + view.w * 0.28 ? " is-right" : "")}
                  style={{ left: pct(p.x, view.x, view.w), top: pct(p.y + p.art.box.t * p.scale - 6, view.y, view.h) }}
                >
                  {p.m.says}
                </div>
              ) : null,
            )}
          </div>
        </div>

        <div className="dcf-doodles" aria-hidden="true">
          {doodleList.map((d, k) => (
            <div
              key={k}
              className="dcf-doodle"
              ref={(el) => void (doodleRefs.current[k] = el)}
              style={{ width: d.size, height: d.size, marginLeft: -d.size / 2, marginTop: -d.size / 2 }}
              onPointerDown={() => popDoodle(k)}
            >
              <span className="dcf-doodle-in" style={delay(tl.doodles + k * 70)}>
                <svg viewBox="-16 -16 32 32" width={d.size} height={d.size}>
                  <Doodle kind={d.kind} />
                </svg>
              </span>
            </div>
          ))}
        </div>

        <div className="dcf-cta">
          <p className="dcf-tagline">
            {words.map((w, k) => (
              <span key={k} className="dcf-word" style={delay(tl.word(k))}>
                {w}{" "}
              </span>
            ))}
          </p>
          <div className="dcf-actions">
            {actions.map((a, k) => (
              <button key={a.label} type="button" className={"dcf-btn dcf-pop " + (a.variant === "outline" ? "is-outline" : "is-solid")} style={delay(tl.action(k))} onClick={a.onClick}>
                {a.icon && (
                  <svg className="dcf-icon" viewBox="-16 -16 32 32" width={20} height={20} aria-hidden="true">
                    <Doodle kind={a.icon} />
                  </svg>
                )}
                <span>{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="dcf-bar dcf-rise" style={delay(120)}>
        <p>{copyright}</p>
        <button
          type="button"
          className="dcf-totop"
          onClick={() => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })}
        >
          <span>Back to top</span>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M12 20 C11 14 12.5 9 12 4 M6 10 C8 8 10 6 12 4 C14 6 16 8 18.5 9.5" />
          </svg>
        </button>
      </div>
    </footer>
  )
}
