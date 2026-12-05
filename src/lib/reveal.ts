/**
 * Marks [data-reveal] elements with data-in the first time they scroll into view; mobile.css plays the entrance.
 * The attribute (not a class) is used so a React re-render can never wipe it. If this code never runs, nothing is
 * hidden: the hidden starting state only exists under html.js-reveal.
 */
export function initReveal() {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) return
  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.setAttribute("data-in", "")
        seen.unobserve(entry.target)
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -4% 0px" },
  )
  const watch = (root: ParentNode) => {
    if (root instanceof Element && root.matches("[data-reveal]:not([data-in])")) seen.observe(root)
    root.querySelectorAll("[data-reveal]:not([data-in])").forEach((el) => seen.observe(el))
  }
  // screens load on demand, so new elements keep arriving after the first paint
  new MutationObserver((records) => {
    for (const record of records) record.addedNodes.forEach((node) => node.nodeType === 1 && watch(node as Element))
  }).observe(document.body, { childList: true, subtree: true })
  watch(document.body)
  document.documentElement.classList.add("js-reveal")
}
