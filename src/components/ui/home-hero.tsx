import { CosmosFromLight } from "@/components/fx/CosmosFromLight"
import { ButtonFx } from "@/components/fx/ButtonFx"
import { CtaArrow } from "@/components/fx/CtaArrow"
import { BrandWordmark } from "@/components/Brand"

/**
 * Landing-page hero: "first light" (fx/CosmosFromLight), the wordmark born out of it, and one action.
 * Entrance animations are plain CSS, so nothing waits on a library.
 */
export function HomeHero({ actionText, onAction }: { actionText: string; onAction: () => void }) {
  return (
    // the top bar is fixed above the page, so the universe also fills the space behind it
    <div className="home-hero relative min-h-[calc(100svh-0.75rem)] w-full flex items-center justify-center overflow-hidden pt-[13rem] pb-24">
      <CosmosFromLight />
      <div className="fg-hero-fade" aria-hidden="true" />

      <div className="relative z-10 container mx-auto px-4 md:px-6 flex flex-col items-center text-center">
        <h1 data-light-anchor className="flex flex-col items-center">
          <span className="fg-mark-birth block">
            <BrandWordmark
              sizes="(min-width: 768px) 600px, 86vw"
              alt="Forgei"
              className="home-mark w-[min(86vw,37.5rem)] h-auto drop-shadow-[0_22px_38px_rgba(0,0,0,.65)]"
            />
          </span>
          <span className="fg-open-freedom mt-4">Open freedom</span>
        </h1>

        <div className="home-cta-wrap fg-in-rise mt-10" style={{ animationDelay: "2.1s" }}>
          <button onClick={onAction} className="neu-cta">
            <ButtonFx />
            <span>{actionText}</span>
            <CtaArrow />
          </button>
        </div>
      </div>
    </div>
  )
}
