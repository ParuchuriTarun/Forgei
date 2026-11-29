import { useEffect, useRef, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, m } from "framer-motion"
import { X } from "lucide-react"

/**
 * The site's popup. Each kind has its own entrance:
 *  - "bloom":  grows out of the button that opened it (creation details)
 *  - "sheet":  rises from the bottom edge (releases)
 *  - "unfold": opens like a shutter from its middle line (source code)
 *  - "stamp":  drops in and lands like a stamp (payments)
 */
export type PopupKind = "bloom" | "sheet" | "unfold" | "stamp"
export type Origin = { x: number; y: number }

const spring = { type: "spring" as const, stiffness: 320, damping: 28 }

function variants(kind: PopupKind, origin?: Origin) {
  const dx = origin ? origin.x - window.innerWidth / 2 : 0
  const dy = origin ? origin.y - window.innerHeight / 2 : 0
  switch (kind) {
    case "bloom":
      return { hidden: { opacity: 0, scale: 0.08, x: dx, y: dy, borderRadius: 200 }, shown: { opacity: 1, scale: 1, x: 0, y: 0, borderRadius: 36, transition: { ...spring, stiffness: 240 } } }
    case "sheet":
      return { hidden: { y: "105%" }, shown: { y: "0%", transition: { ...spring, damping: 30 } } }
    case "unfold":
      return { hidden: { opacity: 0, clipPath: "inset(49% 4% 49% 4% round 36px)" }, shown: { opacity: 1, clipPath: "inset(0% 0% 0% 0% round 36px)", transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } } }
    case "stamp":
      return { hidden: { opacity: 0, scale: 1.55, rotate: -9, y: -70 }, shown: { opacity: 1, scale: 1, rotate: 0, y: 0, transition: { type: "spring" as const, stiffness: 520, damping: 22 } } }
  }
}

export function Popup({ open, onClose, kind, label, origin, wide, children }: {
  open: boolean
  onClose: () => void
  kind: PopupKind
  label: string
  origin?: Origin
  wide?: boolean
  children: ReactNode
}) {
  const panel = useRef<HTMLDivElement>(null)

  // Escape closes, Tab stays inside, the page behind does not scroll, and focus returns to the opener
  useEffect(() => {
    if (!open) return
    const opener = document.activeElement as HTMLElement | null
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const focusTimer = window.setTimeout(() => panel.current?.focus(), 30)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key !== "Tab" || !panel.current) return
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>("button, a[href], input"))
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = previous
      opener?.focus?.({ preventScroll: true })
    }
  }, [open, onClose])

  return createPortal(
    <AnimatePresence>
      {open && (
        <m.div key="scrim" className={`fg-scrim fg-scrim-${kind}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={onClose}>
          <m.div
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className={`fg-popup fg-popup-${kind}${wide ? " fg-popup-wide" : ""}`}
            variants={variants(kind, origin)}
            initial="hidden"
            animate="shown"
            exit="hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="fg-popup-close" onClick={onClose} aria-label="Close">
              <X className="w-5 h-5" />
            </button>
            {children}
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
