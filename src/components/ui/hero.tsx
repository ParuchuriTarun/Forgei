import * as React from "react"
import { m } from "framer-motion"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"

/*
 * Lamp hero (shadcn block).
 *
 * Adapted for this Vite project: no "use client" / next/link (plain <a> inside Button asChild), and it uses
 * framer-motion's lightweight `m` components, which animate because <App/> wraps everything in <LazyMotion>.
 * `HeroGlow` is split out so the same lamp can sit behind any other hero (the landing page uses it behind
 * its own content and line animation).
 */

export interface HeroAction {
  label: string
  href: string
  variant?: ButtonProps["variant"]
}

export interface HeroProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Draw the lamp (light cones, glow and top line) behind the content */
  gradient?: boolean
  /** Add the faint backdrop blur strip across the top of the lamp */
  blur?: boolean
  title: React.ReactNode
  subtitle?: React.ReactNode
  actions?: HeroAction[]
  titleClassName?: string
  subtitleClassName?: string
  actionsClassName?: string
}

/** The lamp: two conic light cones meeting at a bright line, with a soft glow above. Uses the `primary` colour. */
function HeroGlow({ blur = true, className }: { blur?: boolean; className?: string }) {
  return (
    <div className={cn("absolute top-0 isolate z-0 flex w-screen flex-1 items-start justify-center", className)} aria-hidden="true">
      {blur && <div className="absolute top-0 z-50 h-48 w-screen bg-transparent opacity-10 backdrop-blur-md" />}

      {/* Main glow */}
      <div className="absolute inset-auto z-50 h-36 w-[28rem] -translate-y-[-30%] rounded-full bg-primary/60 opacity-80 blur-3xl" />

      {/* Lamp effect */}
      <m.div
        initial={{ width: "8rem" }}
        viewport={{ once: true }}
        transition={{ ease: "easeInOut", delay: 0.3, duration: 0.8 }}
        whileInView={{ width: "16rem" }}
        className="absolute top-0 z-30 h-36 -translate-y-[20%] rounded-full bg-primary/60 blur-2xl"
      />

      {/* Top line */}
      <m.div
        initial={{ width: "15rem" }}
        viewport={{ once: true }}
        transition={{ ease: "easeInOut", delay: 0.3, duration: 0.8 }}
        whileInView={{ width: "30rem" }}
        className="absolute inset-auto z-50 h-0.5 -translate-y-[-10%] bg-primary/60"
      />

      {/* Left gradient cone */}
      <m.div
        initial={{ opacity: 0.5, width: "15rem" }}
        whileInView={{ opacity: 1, width: "30rem" }}
        viewport={{ once: true }}
        transition={{ delay: 0.3, duration: 0.8, ease: "easeInOut" }}
        style={{ backgroundImage: `conic-gradient(var(--conic-position), var(--tw-gradient-stops))` }}
        className="absolute inset-auto right-1/2 h-56 overflow-visible w-[30rem] bg-gradient-conic from-primary/60 via-transparent to-transparent [--conic-position:from_70deg_at_center_top]"
      >
        <div className="absolute w-[100%] left-0 bg-background h-40 bottom-0 z-20 [mask-image:linear-gradient(to_top,white,transparent)]" />
        <div className="absolute w-40 h-[100%] left-0 bg-background bottom-0 z-20 [mask-image:linear-gradient(to_right,white,transparent)]" />
      </m.div>

      {/* Right gradient cone */}
      <m.div
        initial={{ opacity: 0.5, width: "15rem" }}
        whileInView={{ opacity: 1, width: "30rem" }}
        viewport={{ once: true }}
        transition={{ delay: 0.3, duration: 0.8, ease: "easeInOut" }}
        style={{ backgroundImage: `conic-gradient(var(--conic-position), var(--tw-gradient-stops))` }}
        className="absolute inset-auto left-1/2 h-56 w-[30rem] bg-gradient-conic from-transparent via-transparent to-primary/60 [--conic-position:from_290deg_at_center_top]"
      >
        <div className="absolute w-40 h-[100%] right-0 bg-background bottom-0 z-20 [mask-image:linear-gradient(to_left,white,transparent)]" />
        <div className="absolute w-[100%] right-0 bg-background h-40 bottom-0 z-20 [mask-image:linear-gradient(to_top,white,transparent)]" />
      </m.div>
    </div>
  )
}

const Hero = React.forwardRef<HTMLElement, HeroProps>(
  (
    {
      className,
      gradient = true,
      blur = true,
      title,
      subtitle,
      actions,
      titleClassName,
      subtitleClassName,
      actionsClassName,
      ...props
    },
    ref,
  ) => {
    return (
      <section
        ref={ref}
        className={cn(
          "relative z-0 flex min-h-[80vh] w-full flex-col items-center justify-center overflow-hidden rounded-md bg-background",
          className,
        )}
        {...props}
      >
        {gradient && <HeroGlow blur={blur} />}

        <m.div
          initial={{ y: 100, opacity: 0.5 }}
          viewport={{ once: true }}
          transition={{ ease: "easeInOut", delay: 0.3, duration: 0.8 }}
          whileInView={{ y: 0, opacity: 1 }}
          className="relative z-50 container flex justify-center flex-1 flex-col px-5 md:px-10 gap-4 -translate-y-20"
        >
          <div className="flex flex-col items-center text-center space-y-4">
            <h1 className={cn("text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight", titleClassName)}>
              {title}
            </h1>
            {subtitle && <p className={cn("text-xl text-muted-foreground", subtitleClassName)}>{subtitle}</p>}
            {actions && actions.length > 0 && (
              <div className={cn("flex gap-4", actionsClassName)}>
                {actions.map((action, index) => (
                  <Button key={index} variant={action.variant || "default"} asChild>
                    <a href={action.href}>{action.label}</a>
                  </Button>
                ))}
              </div>
            )}
          </div>
        </m.div>
      </section>
    )
  },
)
Hero.displayName = "Hero"

export { Hero, HeroGlow }
