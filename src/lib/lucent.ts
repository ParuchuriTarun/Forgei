import { useEffect, useRef } from "react"

/* Types for the Lucent runtime (src/lucent/lucent.js attaches it to window.Lucent). */
export interface LucentLamp {
  box: HTMLElement
  glow: HTMLElement
  current: HTMLElement | null
  set(el: HTMLElement, animate?: boolean): LucentLamp
  refresh(): void
}

export interface LucentConfig {
  pointerPower: number
  pointerReach: number
  emitReach: number
  autoTier: boolean
  bus: boolean
}

export interface LucentApi {
  cfg: LucentConfig
  emit(el: Element, power: number): void
  lamp(box: HTMLElement, opts?: { items?: string }): LucentLamp
  hue(h: number, el?: HTMLElement): void
  tier(n: 0 | 1 | 2 | 3 | null): number
  refresh(): void
}

declare global {
  interface Window {
    Lucent?: LucentApi
  }
}

/**
 * One lamp per selection group (Law 5). Attach `ref` to the group, mark each selectable child with
 * `data-lc-item="<key>"`, and pass the active key. The lamp glides to the new item on a spring and
 * spills a little light onto its neighbours. Pass `null` when nothing in the group is selected.
 */
export function useLamp<T extends HTMLElement>(activeKey: string | null) {
  const ref = useRef<T>(null)
  const lampRef = useRef<LucentLamp | null>(null)

  useEffect(() => {
    const box = ref.current
    if (!box || !window.Lucent) return
    const lamp = window.Lucent.lamp(box)
    lampRef.current = lamp
    return () => {
      lamp.glow.remove()
      box.classList.remove("lc-lamp", "is-ready")
      lampRef.current = null
    }
  }, [])

  useEffect(() => {
    const lamp = lampRef.current
    const box = ref.current
    if (!lamp || !box) return
    const el = activeKey ? box.querySelector<HTMLElement>(`[data-lc-item="${activeKey}"]`) : null
    if (el) {
      lamp.set(el)
    } else {
      box.classList.remove("is-ready")
    }
  }, [activeKey])

  return ref
}

/**
 * Make an element a light source for the light bus (neighbouring plates pick up its colour).
 * The CSS :hover power (.82) is left in charge of the element's own glow, so the inline value
 * that Lucent.emit() writes is removed again; the bus keeps the power it was registered with.
 */
export function useEmitter<T extends HTMLElement>(power: number | null) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !window.Lucent) return
    if (power && power > 0) {
      window.Lucent.emit(el, power)
      el.style.removeProperty("--lc-pow")
    } else {
      window.Lucent.emit(el, 0)
    }
    return () => {
      window.Lucent?.emit(el, 0)
    }
  }, [power])

  return ref
}
