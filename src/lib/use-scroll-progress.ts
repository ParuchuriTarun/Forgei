import { useEffect, useRef } from "react"

/**
 * Calls `onProgress` (0 → 1) as an element scrolls up through the screen:
 * 0 when its top reaches `start` of the screen height, 1 when its bottom reaches `end`.
 */
export function useScrollProgress<T extends HTMLElement>(onProgress: (el: T, p: number) => void, start = 0.85, end = 0.5) {
  const ref = useRef<T>(null)
  const cb = useRef(onProgress)
  cb.current = onProgress
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const run = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const span = r.height + vh * (start - end)
      const p = Math.min(1, Math.max(0, (vh * start - r.top) / Math.max(1, span)))
      // at the very bottom of the page nothing can scroll further, so count it as complete
      const atEnd = window.scrollY + vh >= document.documentElement.scrollHeight - 2
      cb.current(el, atEnd ? 1 : p)
    }
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(run)
    }
    run()
    window.addEventListener("scroll", queue, { passive: true })
    window.addEventListener("resize", queue)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", queue)
      window.removeEventListener("resize", queue)
    }
  }, [start, end])
  return ref
}
