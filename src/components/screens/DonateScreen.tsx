import { useCallback, useState } from "react"
import { Heart, CreditCard, Coins, Github } from "lucide-react"
import { Popup } from "@/components/ui/popup"
import { ButtonFx } from "@/components/fx/ButtonFx"
import { PAYMENT_LINKS } from "@/lib/links"
import { useLamp } from "@/lib/lucent"

type Method = "card" | "crypto" | "sponsors"
const METHODS: { id: Method; label: string; icon: typeof CreditCard }[] = [
  { id: "card", label: "Card", icon: CreditCard },
  { id: "crypto", label: "Crypto", icon: Coins },
  { id: "sponsors", label: "GitHub Sponsors", icon: Github },
]
const PRESETS = [
  { amount: 10, name: "Spark" },
  { amount: 25, name: "Vanguard" },
  { amount: 75, name: "Patron" },
  { amount: 200, name: "Pillar" },
]
const SLIDER_MAX = 500
const MAX = 100000

/** Each digit is a strip of 0–9 that rolls to its value */
function RollingNumber({ value }: { value: number }) {
  const digits = String(value).split("")
  return (
    <span className="dn-roll" aria-hidden="true" style={{ ["--digits" as string]: digits.length }}>
      <span className="dn-currency">$</span>
      {digits.map((d, i) => (
        // keyed from the right, so the ones column stays the ones column when a digit is added
        <span key={digits.length - i} className="dn-digit">
          <span style={{ transform: `translateY(${-Number(d) * 10}%)` }}>
            {Array.from({ length: 10 }, (_, n) => <b key={n}>{n}</b>)}
          </span>
        </span>
      ))}
    </span>
  )
}

/** The forge pot: it fills with molten orange as the amount grows */
function Crucible({ level }: { level: number }) {
  const y = 330 - level * 215
  return (
    <svg className="dn-pot" viewBox="0 0 360 380" aria-hidden="true">
      <defs>
        <clipPath id="dn-inside">
          <path d="M70 112h220l-20 190c-2 20-18 34-38 34H128c-20 0-36-14-38-34Z" />
        </clipPath>
      </defs>
      <path className="dn-pot-back" d="M70 112h220l-20 190c-2 20-18 34-38 34H128c-20 0-36-14-38-34Z" />
      <g clipPath="url(#dn-inside)">
        <g className="dn-liquid" style={{ transform: `translateY(${y}px)` }}>
          <path className="dn-wave is-back" d="M-240 12q30-18 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0V320H-240Z" />
          <path className="dn-wave" d="M-240 18q30 18 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0V320H-240Z" />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} className="dn-bubble" cx={112 + i * 34} cy={110} r={i % 2 ? 5 : 8} style={{ animationDelay: `${i * 0.55}s` }} />
          ))}
        </g>
      </g>
      <path className="dn-pot-line" d="M70 112h220l-20 190c-2 20-18 34-38 34H128c-20 0-36-14-38-34Z" />
      <rect className="dn-pot-rim" x="48" y="94" width="264" height="26" rx="13" />
      <path className="dn-pot-line" d="M120 336l-14 28 M240 336l14 28" />
      <g className="dn-coin">
        <circle cx="180" cy="40" r="22" />
        <path d="M180 52c-6-5-13-10-13-16 0-8 10-9 13-3 3-6 13-5 13 3 0 6-7 11-13 16Z" />
      </g>
    </svg>
  )
}

export function DonateScreen() {
  const [amount, setAmount] = useState(25)
  const [typed, setTyped] = useState("")
  const [method, setMethod] = useState<Method>("card")
  const [notice, setNotice] = useState(false)
  const close = useCallback(() => setNotice(false), [])
  const methodsRef = useLamp<HTMLDivElement>(method)

  const pick = (n: number) => {
    setAmount(n)
    setTyped("")
  }
  const type = (raw: string) => {
    const clean = raw.replace(/\D/g, "").slice(0, 6)
    setTyped(clean)
    if (clean && Number(clean) > 0) setAmount(Math.min(MAX, Number(clean)))
  }
  const level = Math.min(1, 0.12 + 0.88 * (Math.log(amount) / Math.log(SLIDER_MAX)))
  const tier = [...PRESETS].reverse().find((p) => amount >= p.amount)?.name ?? "Spark"

  const donate = () => {
    const link = PAYMENT_LINKS[method]
    if (link) window.open(link, "_blank", "noopener,noreferrer")
    else setNotice(true)
  }

  return (
    <div className="dn-page">
      <div className="dn-visual" data-reveal="rise">
        <h1>Back the forge.</h1>
        <Crucible level={level} />
      </div>

      <div className="dn-panel neu-card" data-reveal="rise">
        <div className="dn-amount">
          <RollingNumber value={amount} />
          <span className="sr-only" role="status">{amount} US dollars</span>
          <strong key={tier}>{tier}</strong>
        </div>

        <div className="dn-presets" role="group" aria-label="Amount">
          {PRESETS.map((p) => (
            <button key={p.amount} type="button" aria-pressed={amount === p.amount} onClick={() => pick(p.amount)}>
              ${p.amount}
            </button>
          ))}
        </div>

        <input
          className="dn-slider"
          type="range"
          min={1}
          max={SLIDER_MAX}
          value={Math.min(amount, SLIDER_MAX)}
          onChange={(e) => pick(Number(e.target.value))}
          style={{ ["--fill" as string]: `${(Math.min(amount, SLIDER_MAX) / SLIDER_MAX) * 100}%` }}
          aria-label="Amount in US dollars"
        />

        <label className="dn-custom">
          <span>$</span>
          <input type="text" inputMode="numeric" placeholder="Custom amount" value={typed} onChange={(e) => type(e.target.value)} aria-label="Custom amount in US dollars" />
        </label>

        <div ref={methodsRef} className="fg-well lc-lamp dn-methods" role="group" aria-label="Payment method">
          {METHODS.map((mth) => {
            const Icon = mth.icon
            return (
              <button key={mth.id} type="button" data-lc-item={mth.id} aria-pressed={method === mth.id} onClick={() => setMethod(mth.id)}>
                <Icon aria-hidden="true" />
                <span>{mth.label}</span>
              </button>
            )
          })}
        </div>

        <button type="button" className="neu-cta dn-submit" onClick={donate}>
          <ButtonFx idle />
          <Heart className="w-5 h-5 fill-current" aria-hidden="true" />
          <span>Donate ${amount}</span>
        </button>
      </div>

      <Popup open={notice} onClose={close} kind="stamp" label="Payments are not connected yet">
        <div className="pp-center">
          <svg className="pp-stamp" viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="48" pathLength={1} />
            <path d="M60 34v34 M60 84v2" pathLength={1} />
          </svg>
          <h2>Not connected yet</h2>
          <p>Nothing was charged. This payment method has no payment link yet.</p>
          <button type="button" className="neu-cta pp-ok" onClick={close}>Okay</button>
        </div>
      </Popup>
    </div>
  )
}
