import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react"
import { m, AnimatePresence } from "framer-motion"
import { Download, Code2, Maximize2, Check, X } from "lucide-react"
import { Popup, type Origin } from "@/components/ui/popup"
import { ProductArt } from "@/components/ui/product-art"
import { ButtonFx } from "@/components/fx/ButtonFx"
import { InlineWordmark } from "@/components/Brand"
import { PRODUCTS, type Product } from "@/lib/products"
import { PRODUCT_LINKS } from "@/lib/links"

type Dialog = { type: "details" | "release" | "source"; product: Product; origin?: Origin }

/** Where a card comes to rest when it sticks, in px: each one a little lower, so the stack shows its edges */
const stickTop = (i: number) => 104 + i * 20

function Details({ product }: { product: Product }) {
  const [tab, setTab] = useState<"highlights" | "compare">("highlights")
  return (
    <div className="cr-details">
      <h2>{product.name}</h2>
      <div className="cr-tabs" role="tablist">
        {([["highlights", "Highlights"], ["compare", "Closed vs open"]] as const).map(([id, label]) => (
          <button key={id} role="tab" type="button" aria-selected={tab === id} onClick={() => setTab(id)}>
            {tab === id && <span className="cr-tab-pill" />}
            <span>{label}</span>
          </button>
        ))}
      </div>
      <div className="cr-tab-stage">
        <AnimatePresence mode="wait" initial={false}>
          <m.div key={tab} initial={{ opacity: 0, x: tab === "compare" ? 60 : -60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: tab === "compare" ? -60 : 60 }} transition={{ duration: 0.24 }}>
            {tab === "highlights" ? (
              <ul className="cr-list">
                {product.highlights.map((h, i) => (
                  <li key={h} style={{ animationDelay: `${0.12 + i * 0.07}s` }}>
                    <Check aria-hidden="true" />
                    {h}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="cr-compare">
                <div>
                  <h3>Closed</h3>
                  <ul className="cr-list is-closed">
                    {product.comparison.closedSource.map((h, i) => (
                      <li key={h} style={{ animationDelay: `${0.05 + i * 0.07}s` }}>
                        <X aria-hidden="true" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="is-open-side">
                  <h3><InlineWordmark /></h3>
                  <ul className="cr-list">
                    {product.comparison.forgeiOpenSource.map((h, i) => (
                      <li key={h} style={{ animationDelay: `${0.2 + i * 0.07}s` }}>
                        <Check aria-hidden="true" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export function ProductsScreen({ focus }: { focus?: string }) {
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [open, setOpen] = useState(false)
  const stackRef = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])

  const show = (type: Dialog["type"], product: Product) => (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setDialog({ type, product, origin: { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
    setOpen(true)
  }

  // a real link opens straight away; without one, the popup says so honestly
  const act = (type: "release" | "source", product: Product) => (e: MouseEvent<HTMLButtonElement>) => {
    const link = PRODUCT_LINKS[product.id]?.[type]
    if (link) window.open(link, "_blank", "noopener,noreferrer")
    else show(type, product)(e)
  }

  // arriving from a link to one creation: scroll to its card
  useEffect(() => {
    if (!focus) return
    const t = window.setTimeout(() => {
      const i = PRODUCTS.findIndex((p) => p.id === focus)
      const stack = stackRef.current
      const card = stack?.children[i] as HTMLElement | undefined
      if (!stack || !card) return
      // sum the heights above it: a sticky card's own offset changes while it is stuck
      let above = 0
      for (let k = 0; k < i; k++) {
        const c = stack.children[k] as HTMLElement
        above += c.offsetHeight + parseFloat(getComputedStyle(c).marginBottom)
      }
      window.scrollTo({ top: stack.getBoundingClientRect().top + window.scrollY + above - stickTop(i), behavior: "smooth" })
    }, 350)
    return () => window.clearTimeout(t)
  }, [focus])

  // while the next card slides over one, the one underneath shrinks back and dims
  useEffect(() => {
    const stack = stackRef.current
    if (!stack) return
    let raf = 0
    const run = () => {
      raf = 0
      const cards = Array.from(stack.children) as HTMLElement[]
      cards.forEach((card, i) => {
        const next = cards[i + 1]
        let cover = 0
        if (next && getComputedStyle(card).position === "sticky") {
          const gap = next.getBoundingClientRect().top - card.getBoundingClientRect().top
          cover = Math.min(1, Math.max(0, 1 - (gap - 20) / Math.max(1, card.offsetHeight - 20)))
        }
        card.style.setProperty("--cover", cover.toFixed(3))
      })
    }
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(run)
    }
    run()
    window.addEventListener("scroll", queue, { passive: true })
    window.addEventListener("resize", queue)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", queue)
      window.removeEventListener("resize", queue)
    }
  }, [])

  return (
    <div className="cr-page">
      <h1 className="cr-title" aria-label="Creations">
        {"Creations".split("").map((c, i) => (
          <span key={i} aria-hidden="true" style={{ animationDelay: `${i * 0.055}s` }}>{c}</span>
        ))}
      </h1>

      <div className="cr-stack" ref={stackRef}>
        {PRODUCTS.map((p, i) => (
          <article key={p.id} id={`creation-${p.id}`} data-reveal="comet" className={`cr-card${i % 2 ? " is-flipped" : ""}`} style={{ top: stickTop(i), ["--i" as string]: i % 2 }}>
            <div className={`cr-art${i % 2 ? "" : " is-orange"}`}>
              <ProductArt id={p.id as never} />
            </div>
            <div className="cr-body">
              <h2>{p.name}</h2>
              <p className="cr-tagline">{p.tagline}</p>
              <p className="cr-desc">{p.description}</p>
              <div className="cr-actions">
                <button type="button" className="neu-cta cr-primary" onClick={show("details", p)}>
                  <ButtonFx />
                  <span>Details</span>
                  <span className="neu-cta-well" aria-hidden="true"><Maximize2 className="w-4 h-4" /></span>
                </button>
                <button type="button" className="neu-btn" onClick={act("release", p)}>
                  <ButtonFx />
                  <Download aria-hidden="true" />
                  <span>Get it</span>
                </button>
                <button type="button" className="neu-btn" onClick={act("source", p)}>
                  <ButtonFx />
                  <Code2 aria-hidden="true" />
                  <span>Source</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Popup
        open={open}
        onClose={close}
        kind={dialog?.type === "release" ? "sheet" : dialog?.type === "source" ? "unfold" : "bloom"}
        origin={dialog?.origin}
        wide={dialog?.type === "details"}
        label={dialog ? `${dialog.product.name}: ${dialog.type}` : "Creation"}
      >
        {dialog?.type === "details" && <Details product={dialog.product} />}

        {dialog?.type === "release" && (
          <div className="pp-center">
            <svg className="pp-download" viewBox="0 0 120 120" aria-hidden="true">
              <path className="pp-arrow" d="M60 16v54 M38 50l22 22 22-22" />
              <path className="pp-tray" d="M20 80v18c0 5 4 8 9 8h62c5 0 9-3 9-8V80" />
            </svg>
            <h2>Coming soon</h2>
            <p>The {dialog.product.name} download isn&rsquo;t published yet.</p>
            <button type="button" className="neu-cta pp-ok" onClick={close}>Okay</button>
          </div>
        )}

        {dialog?.type === "source" && (
          <div className="pp-center">
            <div className="pp-terminal" aria-hidden="true">
              <div className="pp-terminal-bar"><i /><i /><i /></div>
              <code style={{ animationDelay: ".35s" }}>&gt; open {dialog.product.id}</code>
              <code style={{ animationDelay: "1.25s" }}>&gt; looking for the source link</code>
              <code className="is-last" style={{ animationDelay: "2.15s" }}>&gt; not published yet</code>
            </div>
            <h2>No source link yet</h2>
            <p>The {dialog.product.name} code link hasn&rsquo;t been added to this site.</p>
            <button type="button" className="neu-cta pp-ok" onClick={close}>Okay</button>
          </div>
        )}
      </Popup>
    </div>
  )
}
