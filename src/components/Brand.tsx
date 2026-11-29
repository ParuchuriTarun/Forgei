import logo48 from "@/assets/brand/logo-48.webp"
import logo96 from "@/assets/brand/logo-96.webp"
import logo144 from "@/assets/brand/logo-144.webp"
import logo288 from "@/assets/brand/logo-288.webp"
import wordmark240 from "@/assets/brand/wordmark-240.webp"
import wordmark480 from "@/assets/brand/wordmark-480.webp"
import wordmark960 from "@/assets/brand/wordmark-960.webp"
import wordmarkFull from "@/assets/brand/wordmark-full.webp"
import { cn } from "@/lib/utils"

/*
 * The FORGEI brand assets. The logo comes from Logo.png in the project root; the wordmark is cut from the
 * 2172px original artwork (full-size transparent copy: Wordmark-HQ.png). Every size is pre-downscaled and
 * offered through srcset, so the browser always gets a sharp file for the screen's pixel density.
 */

/** The glass crescent mark. Used in the top panel only. */
export function BrandLogo({ className, alt = "FORGEI" }: { className?: string; alt?: string }) {
  return (
    <img
      src={logo96}
      srcSet={`${logo48} 48w, ${logo96} 96w, ${logo144} 144w, ${logo288} 288w`}
      sizes="48px"
      width={96}
      height={96}
      alt={alt}
      decoding="async"
      draggable={false}
      className={cn("w-auto select-none", className)}
    />
  )
}

/** The glossy "Forgei" wordmark. `sizes` is the width it is shown at, in CSS pixels or any CSS length. */
export function BrandWordmark({ className, sizes = "96px", alt = "FORGEI" }: { className?: string; sizes?: string; alt?: string }) {
  return (
    <img
      src={wordmark480}
      srcSet={`${wordmark240} 240w, ${wordmark480} 480w, ${wordmark960} 960w, ${wordmarkFull} 1456w`}
      sizes={sizes}
      width={1456}
      height={621}
      alt={alt}
      decoding="async"
      draggable={false}
      className={cn("w-auto select-none", className)}
    />
  )
}

/** The wordmark set inside a line of heading text, in place of the typed name. It scales with the text. */
export function InlineWordmark() {
  return <BrandWordmark sizes="220px" className="fg-inline-mark" />
}
