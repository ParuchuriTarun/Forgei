/** The hollow at the end of the main call-to-action, with an SVG arrow that draws itself */
export function CtaArrow() {
  return (
    <span className="neu-cta-well" aria-hidden="true">
      <svg className="fx-arrow" viewBox="0 0 20 16">
        <path d="M2 8h15" pathLength={1} />
        <path d="M11 2l6 6-6 6" pathLength={1} />
      </svg>
    </span>
  )
}
