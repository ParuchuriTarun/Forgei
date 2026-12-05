import { useEffect, useState } from "react"

/** Phones: a narrow screen, or a phone held sideways (short and wide). mobile.css uses the same condition. */
export const COMPACT_QUERY = "(max-width: 600px), (orientation: landscape) and (max-height: 560px)"

export function useCompact() {
  const [compact, setCompact] = useState(() => typeof window !== "undefined" && window.matchMedia(COMPACT_QUERY).matches)
  useEffect(() => {
    const query = window.matchMedia(COMPACT_QUERY)
    const update = () => setCompact(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])
  return compact
}
