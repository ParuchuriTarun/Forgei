import { useState } from "react"
import { Heart, Menu, X } from "lucide-react"
import { BrandLogo, BrandWordmark } from "@/components/Brand"
import { ButtonFx } from "@/components/fx/ButtonFx"
import { useLamp } from "@/lib/lucent"

export type ScreenType = "home" | "forgei" | "products" | "donate"

interface TopPanelProps {
  currentScreen: ScreenType
  onNavigate: (screen: ScreenType) => void
}

const navItems: { id: ScreenType; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "products", label: "Creations" },
]

export function TopPanel({ currentScreen, onNavigate }: TopPanelProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // The tab light glides to the current tab; on screens that are not a tab (story, donate) it rests
  const activeTab = navItems.some((n) => n.id === currentScreen) ? currentScreen : null
  const navRef = useLamp<HTMLElement>(activeTab)

  return (
    <div className="sticky top-3 z-40 w-full px-4 md:px-8 max-w-7xl mx-auto">
      {/* The top bar: one raised pill */}
      <header className="lc-crystal fg-topbar w-full h-[4.25rem] pl-5 pr-3 md:pl-6 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          onClick={() => onNavigate("home")}
          className="group flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-0 p-1 -m-1 rounded-xl"
          aria-label="FORGEI home"
        >
          <BrandLogo className="h-11 transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-3" />
          <BrandWordmark sizes="84px" className="h-9 -ml-0.5 transition-transform duration-500 group-hover:translate-x-0.5" />
        </button>

        {/* Screen navigation: a pressed track; an orange pill glides to the current tab */}
        <nav ref={navRef} className="lc-seg hidden md:inline-flex text-[.95rem]" aria-label="Primary">
          {navItems.map((item) => (
            <button
              key={item.id}
              data-lc-item={item.id}
              onClick={() => onNavigate(item.id)}
              aria-current={currentScreen === item.id ? "page" : undefined}
              className="px-5 py-2"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Donate goes to the donate page. There is no donate popup. */}
          <button
            onClick={() => onNavigate("donate")}
            aria-current={currentScreen === "donate" ? "page" : undefined}
            className="lc-emitter top-donate"
          >
            <ButtonFx />
            <Heart className="fill-current" aria-hidden="true" />
            <span>Donate</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden grid place-items-center w-11 h-11 rounded-full text-ink bg-transparent border-0 cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="fg-menu lc-plate lc-r-md md:hidden mt-3 p-3 flex flex-col gap-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id)
                setMobileMenuOpen(false)
              }}
              aria-current={currentScreen === item.id ? "page" : undefined}
              className={`w-full text-left px-4 py-3 rounded-xl text-base font-medium border-0 cursor-pointer ${
                currentScreen === item.id ? "lc-emitter !justify-start !rounded-xl" : "bg-transparent text-ink-2"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
