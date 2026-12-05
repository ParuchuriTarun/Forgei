import wordmark240 from "@/assets/brand/wordmark-240.webp"
import wordmark480 from "@/assets/brand/wordmark-480.webp"
import wordmark960 from "@/assets/brand/wordmark-960.webp"
import wordmarkFull from "@/assets/brand/wordmark-full.webp"
import { cn } from "@/lib/utils"

/*
 * The FORGEI brand: the wordmark, whose "O" is the emblem (there is no separate logo). It is cut from the full-size
 * transparent artwork in Wordmark-HQ.png. Every size is pre-downscaled and offered through srcset, so the browser
 * always gets a sharp file for the screen's pixel density.
 */

/** The glossy "Forgei" wordmark. `sizes` is the width it is shown at, in CSS pixels or any CSS length. */
export function BrandWordmark({ className, sizes = "96px", alt = "FORGEI" }: { className?: string; sizes?: string; alt?: string }) {
  return (
    <img
      src={wordmark480}
      srcSet={`${wordmark240} 240w, ${wordmark480} 480w, ${wordmark960} 960w, ${wordmarkFull} 1626w`}
      sizes={sizes}
      width={1626}
      height={702}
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
