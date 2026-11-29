/*
 * Your real links. Leave one empty and the button opens a popup that says it is not available yet:
 * the site never pretends that a download started or that money was taken.
 */
export const PRODUCT_LINKS: Record<string, { release?: string; source?: string }> = {
  voiceflow: { release: "", source: "" },
  melophile: { release: "", source: "" },
  aura: { release: "", source: "" },
  todo: { release: "", source: "" },
}

/** Payment pages (for example a Stripe Payment Link or your GitHub Sponsors page) */
export const PAYMENT_LINKS: Record<"card" | "crypto" | "sponsors", string> = {
  card: "",
  crypto: "",
  sponsors: "",
}
