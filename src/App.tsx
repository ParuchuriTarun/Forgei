import { lazy, Suspense, useCallback, useEffect, useState } from "react"
import { LazyMotion } from "framer-motion"
import { WelcomeAnimation } from "@/components/WelcomeAnimation"
import { TopPanel, type ScreenType } from "@/components/TopPanel"
import { HomeScreen } from "@/components/screens/HomeScreen"

// Everything except the landing page is split out and fetched on demand (and prefetched while the welcome plays)
const importForgei = () => import("@/components/screens/ForgeiScreen").then((m) => ({ default: m.ForgeiScreen }))
const importProducts = () => import("@/components/screens/ProductsScreen").then((m) => ({ default: m.ProductsScreen }))
const importDonate = () => import("@/components/screens/DonateScreen").then((m) => ({ default: m.DonateScreen }))
const importFooter = () => import("@/components/SiteFooter").then((m) => ({ default: m.SiteFooter }))
const ForgeiScreen = lazy(importForgei)
const ProductsScreen = lazy(importProducts)
const DonateScreen = lazy(importDonate)
const SiteFooter = lazy(importFooter)

// framer-motion's animation features load as their own chunk, after first paint
const loadMotionFeatures = () => import("@/lib/motion-features").then((res) => res.default)

type Phase = "welcome" | "exiting" | "done"

export default function App() {
  const [phase, setPhase] = useState<Phase>("welcome")
  // `visit` changes on every navigation, so choosing the page you are on takes you back to its start
  const [page, setPage] = useState<{ screen: ScreenType; focus?: string; visit: number }>({ screen: "home", visit: 0 })

  const navigate = useCallback((screen: ScreenType, focus?: string) => {
    setPage((p) => ({ screen, focus, visit: p.visit + 1 }))
  }, [])

  // While the welcome plays the browser is idle: fetch everything the site needs next
  useEffect(() => {
    const idle = (window as any).requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300))
    idle(() => {
      loadMotionFeatures()
      importProducts()
      importForgei()
      importDonate()
      importFooter()
    })
  }, [])

  // each page starts at its top
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }, [page.visit])

  // Let the fade-out begin on its own frame first; mounting the whole site in the same frame as the click stalls the transition
  const onExitStart = useCallback(() => {
    window.setTimeout(() => setPhase((p) => (p === "welcome" ? "exiting" : p)), 120)
  }, [])
  const onComplete = useCallback(() => setPhase("done"), [])

  // The site mounts when the welcome starts fading, not before: nothing renders or animates unseen underneath it
  const siteVisible = phase !== "welcome"
  const { screen, focus, visit } = page

  return (
    <LazyMotion features={loadMotionFeatures}>
      <div className="app-root relative min-h-screen font-sans text-ink">
        {phase !== "done" && <WelcomeAnimation onExitStart={onExitStart} onComplete={onComplete} />}

        {siteVisible && (
          <>
            <TopPanel currentScreen={screen} onNavigate={navigate} />

            <Suspense fallback={<div className="min-h-screen" />}>
              {/* each page has its own entrance (pages.css) */}
              <main key={visit} className={`page page-${screen} min-h-[calc(100vh-80px)]`}>
                {screen === "home" && (
                  <HomeScreen
                    onNavigateToProducts={(id) => navigate("products", id)}
                    onNavigateToForgei={() => navigate("forgei")}
                    onOpenDonate={() => navigate("donate")}
                  />
                )}
                {screen === "forgei" && <ForgeiScreen onNavigateToProducts={() => navigate("products")} onOpenDonate={() => navigate("donate")} />}
                {screen === "products" && <ProductsScreen focus={focus} />}
                {screen === "donate" && <DonateScreen />}
              </main>
            </Suspense>
            {/* its own boundary: a page never waits for the footer's code, or the other way round */}
            <Suspense fallback={null}>
              <SiteFooter onNavigate={navigate} />
            </Suspense>
          </>
        )}
      </div>
    </LazyMotion>
  )
}
