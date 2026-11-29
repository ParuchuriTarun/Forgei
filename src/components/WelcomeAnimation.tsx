import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { SilkBackground } from "@/components/ui/silk-background"
import { STROKE_WIDTH, WELCOME_STROKES, WELCOME_VIEWBOX } from "@/components/welcome-strokes"

interface WelcomeAnimationProps {
  /** Fired the moment the exit starts, so the site can mount underneath the fading overlay */
  onExitStart: () => void
  /** Fired when the overlay has fully faded and can be removed */
  onComplete: () => void
}

const EXIT_MS = 850

// Pen timing, taken from the original handwriting animation
const SPEED = 470 // drawing speed in stroke units per second
const OVERLAP = 0.88 // each stroke starts when the previous one is 88% done
const MIN_DUR = 0.045
const DASHPAD = 9 // hides the round cap of a not-yet-drawn stroke
const START_DELAY_MS = 500

const [VB_X, VB_Y, VB_W, VB_H] = WELCOME_VIEWBOX.split(" ").map(Number)

/** "welcome", written stroke by stroke with a solid white pen */
function HandwrittenWelcome() {
  const svgRef = useRef<SVGSVGElement>(null)

  // Hide every stroke before the first paint, so the finished word never flashes
  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const paths = Array.from(svg.querySelectorAll<SVGPathElement>("path"))
    const lengths = paths.map((p) => p.getTotalLength())
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

    paths.forEach((p, i) => {
      const L = lengths[i]
      p.style.transition = "none"
      p.style.strokeDasharray = `${L} ${L + 2 * DASHPAD}`
      p.style.strokeDashoffset = reduced ? "0" : `${L + DASHPAD}`
    })
    if (reduced) return

    // schedule: strokes overlap slightly, like a pen that never quite lifts
    let t = 0
    const plan = lengths.map((L) => {
      const dur = Math.max(MIN_DUR, L / SPEED)
      const start = t
      t += dur * OVERLAP
      return { dur, start }
    })

    let raf = 0
    const timer = window.setTimeout(() => {
      void svg.getBoundingClientRect() // commit the hidden state first
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => {
          paths.forEach((p, i) => {
            p.style.transition = `stroke-dashoffset ${plan[i].dur}s cubic-bezier(.42,.01,.24,1) ${plan[i].start}s`
            p.style.strokeDashoffset = "0"
          })
        })
      })
    }, START_DELAY_MS)

    return () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <svg
      ref={svgRef}
      viewBox={WELCOME_VIEWBOX}
      role="img"
      aria-label="welcome"
      style={{ width: "clamp(15rem, 34vw, 36rem)", height: "auto", overflow: "visible" }}
    >
      <defs>
        {/* soft white halo behind the ink, as in the original animation */}
      </defs>
      <g
        fill="none"
        stroke="#ffffff"
        strokeWidth={STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {WELCOME_STROKES.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  )
}

export function WelcomeAnimation({ onExitStart, onComplete }: WelcomeAnimationProps) {
  const exitingRef = useRef(false)
  const timerRef = useRef<number>()
  const [exiting, setExiting] = useState(false)

  // Only a click leaves the welcome screen
  const handleExit = useCallback(() => {
    if (exitingRef.current) return
    exitingRef.current = true
    setExiting(true)
    onExitStart()
    timerRef.current = window.setTimeout(onComplete, EXIT_MS + 30)
  }, [onExitStart, onComplete])

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  return (
    <div
      onClick={handleExit}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black text-white cursor-pointer select-none"
      role="button"
      aria-label="Welcome. Click anywhere to enter"
      style={{
        opacity: exiting ? 0 : 1,
        transform: exiting ? "scale(1.05)" : "scale(1)",
        filter: exiting ? "blur(10px)" : "blur(0px)",
        transition: `opacity ${EXIT_MS}ms cubic-bezier(.45,.03,.52,.96), transform ${EXIT_MS}ms cubic-bezier(.45,.03,.52,.96), filter ${EXIT_MS}ms cubic-bezier(.45,.03,.52,.96)`,
      }}
    >
      {/* 1. Fullscreen WebGL background: flowing silk (from 21st.dev, in the FORGEI colours) */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <SilkBackground paused={exiting} />
      </div>

      {/* 2. Ambient dark vignette: unchanged */}
      <div className="absolute inset-0 z-10 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_55%,rgba(0,0,0,0.55)_100%)]" />

      {/* 3. The handwriting animation */}
      <div className="relative z-20 flex items-center justify-center text-center px-4 w-full select-none pointer-events-none">
        <HandwrittenWelcome />
      </div>
    </div>
  )
}
