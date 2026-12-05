import { useState } from "react"
import { Code2, Zap, ShieldCheck, Users, ArrowRight } from "lucide-react"
import { BrandWordmark, InlineWordmark } from "@/components/Brand"
import { Reveal } from "@/components/ui/reveal"
import { ButtonFx } from "@/components/fx/ButtonFx"
import { CtaArrow } from "@/components/fx/CtaArrow"

interface ForgeiScreenProps {
  onNavigateToProducts: () => void
  onOpenDonate: () => void
}

const PROMISES = [
  { icon: Code2, title: "Open code", text: "Every line is meant to be published openly, with permissive licences, so you can check it yourself." },
  { icon: Zap, title: "Native craft", text: "No sluggish web wrappers. We engineer efficient native programs and aim for responses under 50 milliseconds." },
  { icon: ShieldCheck, title: "Your privacy", text: "Offline-first by default. Your data is your property and it stays on your side." },
  { icon: Users, title: "Open to all", text: "The best software should be within reach of every person, whatever their means." },
]

/** A hammer striking an anvil, throwing sparks. Motion is plain CSS (pages.css). */
function ForgeArt() {
  return (
    <svg className="st-forge" viewBox="0 0 420 360" aria-hidden="true">
      <path className="st-anvil" d="M62 222h236c22 0 42-6 62-18-4 36-30 58-76 64l-8 34h26c10 0 16 8 16 18v8H108v-8c0-10 6-18 16-18h26l-8-34c-42-4-72-20-80-46Z" />
      <rect className="st-hot" x="128" y="204" width="130" height="18" rx="9" />
      <g className="st-hammer">
        <rect className="st-handle" x="236" y="116" width="170" height="20" rx="10" />
        <path className="st-head" d="M178 74h64c8 0 14 6 14 14v78c0 8-6 14-14 14h-64c-8 0-14-6-14-14V88c0-8 6-14 14-14Z" />
        <rect className="st-band" x="164" y="108" width="92" height="12" />
      </g>
      <g className="st-sparks">
        {[-158, -134, -112, -68, -46, -22].map((a, i) => (
          <g key={a} transform={`translate(${i < 3 ? 150 : 246} 206) rotate(${a})`}>
            <path className="st-spark" d="M22 0h30" style={{ animationDelay: `${i * 0.012}s` }} />
          </g>
        ))}
      </g>
      <path className="st-ground" d="M40 340h340" />
    </svg>
  )
}

export function ForgeiScreen({ onNavigateToProducts, onOpenDonate }: ForgeiScreenProps) {
  const [active, setActive] = useState(0)
  return (
    <div className="st-page">
      <header className="st-hero">
        <h1>
          <span className="st-inside">Inside</span>
          <span className="st-mark">
            <BrandWordmark sizes="(min-width: 900px) 520px, 80vw" alt="Forgei" className="w-full h-auto" />
          </span>
        </h1>
        <ForgeArt />
      </header>

      <section className="st-chapter">
        <h2>Born virtual.</h2>
        <div>
          <Reveal as="p" variant="rise" enter={{ from: { opacity: 0, y: 40 }, to: { opacity: 1, y: 0 }, amount: 0.2 }}>
            <span className="lg-only">
              <InlineWordmark /> was founded in the virtual world on a simple truth: the digital realm belongs to those who build it, explore it and live in it. Yet closed-source giants have put up toll gates, locked people into their own silos and turned tools into subscription treadmills.
            </span>
            <span className="sm-only">Founded in the virtual world on one idea: software belongs to the people who use it.</span>
          </Reveal>
          <Reveal as="p" variant="rise" index={1} enter={{ from: { opacity: 0, y: 40 }, to: { opacity: 1, y: 0 }, amount: 0.2, delay: 0.15 }}>
            <span className="lg-only">
              FORGEI is the counter-force: the drive of a serious engineering company with the open heart of a community. We answer to no investors, sell no user data and keep no secrets in the code.
            </span>
            <span className="sm-only">No investors. No user data sold. No secrets in the code.</span>
          </Reveal>
        </div>
      </section>

      <section className="st-section">
        <h2>Our promise</h2>
        <div className="st-panels">
          {PROMISES.map((p, i) => {
            const Icon = p.icon
            return (
              <button
                key={p.title}
                type="button"
                data-reveal="wipe"
                style={{ ["--i" as string]: i }}
                className={"st-panel" + (active === i ? " is-active" : "")}
                aria-expanded={active === i}
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <Icon aria-hidden="true" />
                <span className="st-panel-title">{p.title}</span>
                <span className="st-panel-text">{p.text}</span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="st-orbit">
        <svg viewBox="-400 -400 800 800" aria-hidden="true">
          {[270, 322, 374].map((r, i) => (
            <g key={r} className={`st-ring st-ring-${i}`}>
              <circle r={r} className="st-ring-line" />
              <circle cx={r} cy="0" r={13 - i * 2} className="st-planet" />
              <circle cx={-r} cy="0" r="5" className="st-moon" />
            </g>
          ))}
        </svg>
        <div className="st-orbit-text">
          <h2>A home for builders</h2>
          <p>
            <span className="lg-only">Here you are not just someone using software. You are heard, respected and welcome, and what you say helps these tools feel like home.</span>
            <span className="sm-only">You are heard here. What you say shapes the tools.</span>
          </p>
          <div>
            <button type="button" onClick={onOpenDonate} className="neu-cta">
              <ButtonFx />
              <span>Support us</span>
              <CtaArrow />
            </button>
            <button type="button" onClick={onNavigateToProducts} className="neu-btn">
              <ButtonFx />
              <span>See creations</span>
              <ArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
