import { m } from "framer-motion"
import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react"
import { useCompact } from "@/lib/use-compact"

type Variant = "rise" | "wipe" | "comet" | "pop"
type Values = Record<string, number | string>
export type Enter = { from: Values; to: Values; amount?: number; delay?: number }

/**
 * One element, two ways of appearing.
 *  - wide screens: the framer-motion entrance given in `enter`
 *  - phones: a plain CSS entrance chosen by `variant` (see mobile.css)
 * Phones get no sideways movement at all: anything that starts off to the side widens the page and lets it be
 * swiped into blank space.
 */
export function Reveal({
  as = "div",
  variant = "rise",
  index = 0,
  enter,
  className,
  style,
  children,
  ...rest
}: {
  as?: "div" | "article" | "p" | "li" | "section"
  variant?: Variant
  index?: number
  enter?: Enter
  className?: string
  style?: CSSProperties
  children: ReactNode
} & Omit<HTMLAttributes<HTMLElement>, "className" | "style" | "children">) {
  const compact = useCompact()
  const props = { className, "data-reveal": variant, style: { ...style, ["--i" as string]: index } as CSSProperties, ...rest }
  if (compact || !enter) {
    const Tag = as as ElementType
    return <Tag {...props}>{children}</Tag>
  }
  const Motion = (m as unknown as Record<string, ElementType>)[as]
  return (
    <Motion
      {...props}
      initial={enter.from}
      whileInView={enter.to}
      viewport={{ once: true, amount: enter.amount ?? 0.3 }}
      transition={{ duration: 0.8, delay: enter.delay ?? 0, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Motion>
  )
}
