import DoodleCrewFooter from "@/components/ui/doodle-crew-footer"
import type { ScreenType } from "@/components/TopPanel"
import { PRODUCTS } from "@/lib/products"

/** The FORGEI content of the footer. It floats on its own card, clear of the page's sides and bottom. */
export function SiteFooter({ onNavigate }: { onNavigate: (screen: ScreenType, focus?: string) => void }) {
  return (
    <div className="site-footer">
      <DoodleCrewFooter
        blurb="Open tools, forged for everyone."
        tagline="Your software should belong to you."
        columns={[
          {
            title: "Explore",
            links: [
              { label: "Home", onSelect: () => onNavigate("home") },
              { label: "Creations", onSelect: () => onNavigate("products") },
              { label: "Our story", onSelect: () => onNavigate("forgei") },
              { label: "Donate", onSelect: () => onNavigate("donate") },
            ],
          },
          { title: "Creations", links: PRODUCTS.map((p) => ({ label: p.name, onSelect: () => onNavigate("products", p.id) })) },
        ]}
        actions={[
          { label: "Explore creations", icon: "hammer", variant: "outline", onClick: () => onNavigate("products") },
          { label: "Donate", icon: "heart", variant: "solid", onClick: () => onNavigate("donate") },
        ]}
        copyright={`© ${new Date().getFullYear()} FORGEI`}
      />
    </div>
  )
}
