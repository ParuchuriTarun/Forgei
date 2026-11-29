/**
 * An SVG burst (a ring and eight rays) wherever a button is pressed. One delegated listener covers every
 * button. The burst lives on <body>, so it keeps playing even if the click changes the screen.
 * Off for people who ask for reduced motion.
 */
const NS = "http://www.w3.org/2000/svg"

export function initButtonSparks() {
  if (typeof window === "undefined") return
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
  document.addEventListener(
    "click",
    (e) => {
      if (reduced.matches) return
      const button = (e.target as Element | null)?.closest?.("button")
      if (!button || button.disabled) return
      let x = e.clientX
      let y = e.clientY
      if (e.detail === 0) {
        // keyboard activation: burst from the middle of the button
        const r = button.getBoundingClientRect()
        x = r.left + r.width / 2
        y = r.top + r.height / 2
      }
      const svg = document.createElementNS(NS, "svg")
      svg.setAttribute("viewBox", "-60 -60 120 120")
      svg.setAttribute("class", "fg-spark")
      svg.setAttribute("aria-hidden", "true")
      svg.style.left = `${x}px`
      svg.style.top = `${y}px`
      const ring = document.createElementNS(NS, "circle")
      ring.setAttribute("r", "6")
      svg.appendChild(ring)
      for (let i = 0; i < 8; i++) {
        const ray = document.createElementNS(NS, "line")
        ray.setAttribute("x1", "0")
        ray.setAttribute("x2", "0")
        ray.setAttribute("y1", "-14")
        ray.setAttribute("y2", i % 2 ? "-34" : "-46")
        ray.setAttribute("pathLength", "1")
        ray.setAttribute("transform", `rotate(${i * 45 + 22})`)
        svg.appendChild(ray)
      }
      document.body.appendChild(svg)
      window.setTimeout(() => svg.remove(), 650)
    },
    true,
  )
}
