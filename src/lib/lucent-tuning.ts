/**
 * Lucent is still used for its motion helpers (the gliding selection indicator and press bookkeeping), but the
 * site is now soft-UI (see src/neumorphism.css), which has no light bus, so the cursor lamp and emitter light
 * are switched off. The automatic tier downgrade is also off: nothing here depends on blur or glow any more.
 */
export function tuneLucent() {
  const L = window.Lucent
  if (!L) return
  L.cfg.autoTier = false
  L.cfg.bus = false
  L.cfg.pointerPower = 0
  L.tier(null)
}
