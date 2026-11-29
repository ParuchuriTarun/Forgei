/**
 * SVG edge animation for a button. Put it first inside the button.
 * On hover or keyboard focus the outline draws itself and a spark of light runs around it.
 * `idle` keeps the spark circling slowly even at rest (for a screen's main action).
 */
export function ButtonFx({ idle = false }: { idle?: boolean }) {
  return (
    <svg className={idle ? "fg-fx fg-fx-idle" : "fg-fx"} aria-hidden="true" focusable="false">
      <rect className="fg-fx-line" rx="16" pathLength={100} />
      <rect className="fg-fx-spark" rx="16" pathLength={100} />
    </svg>
  )
}
