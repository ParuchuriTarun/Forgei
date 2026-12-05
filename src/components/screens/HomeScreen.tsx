import { useState } from "react"
import { ArrowRight, Plus, BookOpen } from "lucide-react"
import { HomeHero } from "@/components/ui/home-hero"
import { ProductArt } from "@/components/ui/product-art"
import { Reveal } from "@/components/ui/reveal"
import { ButtonFx } from "@/components/fx/ButtonFx"
import { CtaArrow } from "@/components/fx/CtaArrow"
import { InlineWordmark } from "@/components/Brand"
import { PRODUCTS } from "@/lib/products"
import { useScrollProgress } from "@/lib/use-scroll-progress"
import { COMPACT_QUERY } from "@/lib/use-compact"

interface HomeScreenProps {
  onNavigateToProducts: (focus?: string) => void
  onNavigateToForgei: () => void
  onOpenDonate: () => void
}

/* Every text that has a "short" version shows the long one on wide screens and the short one on phones. */

const INTRO =
  "FORGEI is an open-source enterprise born in the virtual world. We take software that is closed, rented and watching you, and we rebuild it so it is open, fast and yours. The code is published for anyone to read. Your data stays with you. And nothing you rely on is locked behind a subscription."
const INTRO_SHORT = "We rebuild closed software so it is open, fast and yours."

const WHY = [
  {
    title: "You rent what you use",
    text: "Closed software is often something you never really own. You pay again every month, the price can change whenever its maker decides, and a feature you depend on can move behind a higher plan overnight.",
    short: "Monthly fees, and prices that can change.",
  },
  {
    title: "It watches while you work",
    text: "Many closed tools send what you type, say and open to servers you cannot inspect. When the code is hidden, you have to take the company's word for what leaves your computer.",
    short: "You can't check what it sends out.",
  },
  {
    title: "It can vanish",
    text: "When a closed product is shut down, your workflow goes with it. Open code is different: it can be read, repaired, copied and carried on by anyone, even if the people who started it stop.",
    short: "If it shuts down, your work goes with it.",
  },
]

const SUMMARY: Record<string, string> = {
  voiceflow: "Speak, and your words appear right at the cursor. Voice Flow is native Windows dictation that works offline, trims filler words as you talk, and puts your clipboard back the way you left it.",
  melophile: "Your music, played in full quality. Melophile is a Rust and Tauri player with lossless playback, local library organisation and no DRM standing between you and your files.",
  aura: "A second pair of eyes for what is on your screen. Aura is a visual perception tool that helps developers and creators spot code errors and interface defects, using computer vision that runs on your own device, with no frames uploaded to the cloud.",
  todo: "A focused, distraction-free task and alarm app for your desktop. Your tasks live in a local database that you own, there is no cloud sign-in, and you can create and finish them from the keyboard.",
}
const SUMMARY_SHORT: Record<string, string> = {
  voiceflow: "Dictate at the cursor. Offline and private.",
  melophile: "Lossless music, local library, no DRM.",
  aura: "Spots code and UI errors on your own device.",
  todo: "Focused tasks and alarms, kept on your PC.",
}

const STEPS = [
  { title: "Pick a locked tool", text: "We start with closed software that people lean on every day and that costs them money, privacy or control. Voice dictation, music, vision assistants and everyday utilities are where we began.", short: "Closed software that costs people money, privacy or control." },
  { title: "Rebuild it natively", text: "We write it again from the ground up in C#, Rust and other lightweight native code. No heavy web wrapper pretending to be an app: the aim is software that opens quickly and answers at once.", short: "Fast native code, not a heavy web wrapper." },
  { title: "Open the code", text: "The source is published under permissive licences, so you can read it, check it, change it and share it. Privacy stops being a promise and becomes something you can verify.", short: "Published for anyone to read, check and change." },
  { title: "Shape it with you", text: "The people who use a tool know where it hurts. Feedback from students, artists, engineers and elders alike decides what we fix and what we forge next.", short: "Your feedback decides what we forge next." },
]

const VALUES = [
  { title: "Open code", text: "Published for everyone to read and improve. Nothing important is hidden." },
  { title: "Privacy first", text: "Offline-first by default, with no telemetry. Your data is your property." },
  { title: "Native speed", text: "Small, quick programs built close to the machine instead of bloated wrappers." },
  { title: "No investors", text: "No venture capital and no advertisements, so the only people to please are the ones using the tools." },
  { title: "Free to use", text: "Good software should reach everyone, whatever they can afford." },
  { title: "Community voice", text: "You are not a metric or an ad target here. What you say changes what gets built." },
]

const FAQ = [
  { q: "What is FORGEI?", a: "FORGEI builds open-source alternatives to closed-source software. For each tool that locks people in, the goal is a faster, cleaner version that anyone can read, use and improve.", short: "Open-source alternatives to closed software, free for anyone to use." },
  { q: "Where is FORGEI based?", a: "In the virtual world. It was founded there rather than in a building of brick and concrete, and it is built to be open to people wherever they are.", short: "In the virtual world, open to people everywhere." },
  { q: "How is it funded?", a: "By people who believe in the work. FORGEI takes no venture capital and shows no advertisements, so donations are what keep the forge running.", short: "By donations. No investors, no ads." },
  { q: "What do the tools cost?", a: "The aim is for every FORGEI creation to be free and open source, with no subscription standing between you and the features.", short: "The aim is free and open source." },
  { q: "How can I help?", a: "Use the tools, say what is broken and what is missing, tell someone who needs them, or support the work with a donation.", short: "Use the tools, send feedback, or donate." },
]

function Both({ full, short }: { full: string; short: string }) {
  return (
    <>
      <span className="lg-only">{full}</span>
      <span className="sm-only">{short}</span>
    </>
  )
}

/** A paragraph whose words light up one after another as it scrolls into view */
function ScrollWords({ text }: { text: string }) {
  const ref = useScrollProgress<HTMLParagraphElement>((el, p) => {
    const words = el.children
    const lit = Math.round(p * words.length)
    for (let i = 0; i < words.length; i++) words[i].classList.toggle("is-lit", i < lit)
  }, 0.88, 0.55)
  return (
    <p ref={ref} className="home-words">
      {text.split(" ").map((w, i) => (
        <span key={i}>{w} </span>
      ))}
    </p>
  )
}

/** The build process: an orange line draws down the steps as you scroll, lighting each one it passes */
function Timeline() {
  const ref = useScrollProgress<HTMLOListElement>((el, p) => {
    el.style.setProperty("--p", p.toFixed(4))
    const reach = p * el.offsetHeight + 24
    el.querySelectorAll<HTMLElement>(".home-step").forEach((step) => step.classList.toggle("is-on", step.offsetTop < reach))
  }, 0.75, 0.62)
  return (
    <ol ref={ref} className="home-timeline">
      <span className="home-timeline-line" aria-hidden="true" />
      {STEPS.map((s, i) => (
        <li key={s.title} className="home-step">
          <span className="home-step-num" aria-hidden="true">{i + 1}</span>
          <div className="home-step-card">
            <h3>{s.title}</h3>
            <p><Both full={s.text} short={s.short} /></p>
          </div>
        </li>
      ))}
    </ol>
  )
}

function Faq() {
  // on a phone every question starts closed, so the list is short
  const [open, setOpen] = useState(() => (typeof window !== "undefined" && window.matchMedia(COMPACT_QUERY).matches ? -1 : 0))
  return (
    <div className="home-faq">
      {FAQ.map((f, i) => {
        const isOpen = open === i
        return (
          <div key={f.q} data-reveal="rise" style={{ ["--i" as string]: 0 }} className={"home-faq-item" + (isOpen ? " is-open" : "")}>
            <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)}>
              <span>{f.q}</span>
              <i aria-hidden="true"><Plus /></i>
            </button>
            <div className="home-faq-body">
              <div><p><Both full={f.a} short={f.short} /></p></div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function HomeScreen({ onNavigateToProducts, onNavigateToForgei, onOpenDonate }: HomeScreenProps) {
  return (
    <div>
      <HomeHero actionText="Explore Creations" onAction={() => onNavigateToProducts()} />

      <section className="home-section">
        <h2 className="home-title">Software, set free.</h2>
        <div className="lg-only"><ScrollWords text={INTRO} /></div>
        <div className="sm-only"><ScrollWords text={INTRO_SHORT} /></div>
      </section>

      <section className="home-section home-why">
        <h2 className="home-title home-why-title">Why we exist</h2>
        <div className="home-why-list">
          {WHY.map((w, i) => (
            <Reveal
              key={w.title}
              as="article"
              variant="wipe"
              index={i}
              className="neu-card home-why-card"
              enter={{ from: { opacity: 0, x: i % 2 ? -80 : 80 }, to: { opacity: 1, x: 0 }, amount: 0.35 }}
            >
              <h3>{w.title}</h3>
              <p><Both full={w.text} short={w.short} /></p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="home-section">
        <h2 className="home-title">What we make</h2>
        <div className="home-bento">
          {PRODUCTS.map((p, i) => (
            <Reveal
              key={p.id}
              variant="comet"
              className={"home-bento-cell home-bento-" + p.id}
              enter={{ from: { opacity: 0, y: 60 }, to: { opacity: 1, y: 0 }, amount: 0.25, delay: (i % 2) * 0.12 }}
            >
              <button type="button" className={"home-product" + (i === 0 || i === 3 ? " is-orange" : "")} onClick={() => onNavigateToProducts(p.id)}>
                <ProductArt id={p.id as never} />
                <span className="home-product-name">
                  {p.name}
                  <ArrowRight aria-hidden="true" />
                </span>
                <span className="home-product-text"><Both full={SUMMARY[p.id]} short={SUMMARY_SHORT[p.id]} /></span>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="home-section">
        <h2 className="home-title">How we build</h2>
        <Timeline />
      </section>

      <section className="home-section">
        <h2 className="home-title">What we stand for</h2>
        <ul className="home-values">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} as="li" variant="pop" index={i % 2}>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="home-section home-faq-wrap">
        <h2 className="home-title">Questions</h2>
        <Faq />
      </section>

      <section className="home-section">
        <Reveal
          variant="pop"
          className="home-closing"
          enter={{ from: { opacity: 0, scale: 0.92 }, to: { opacity: 1, scale: 1 }, amount: 0.4 }}
        >
          <h2>Fuel the forge.</h2>
          <p>
            <span className="lg-only"><InlineWordmark /> has no investors and no ads. If these tools matter to you, you can help keep them being built.</span>
            <span className="sm-only">No investors. No ads.</span>
          </p>
          <div className="home-closing-actions">
            <button type="button" onClick={onOpenDonate} className="neu-cta neu-cta-dark">
              <ButtonFx />
              <span>Donate</span>
              <CtaArrow />
            </button>
            <button type="button" onClick={onNavigateToForgei} className="neu-btn neu-btn-white">
              <ButtonFx />
              <span>Our story</span>
              <BookOpen aria-hidden="true" />
            </button>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
