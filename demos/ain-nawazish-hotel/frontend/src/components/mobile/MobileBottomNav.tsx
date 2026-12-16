import { NavLink, useLocation } from "react-router-dom"
import { LayoutDashboard, ShoppingCart, ClipboardList, BarChart3 } from "lucide-react"
import { usePosStore } from "../../store/posStore"

const TABS = [
  { path: "/dashboard", match: ["/", "/dashboard"], label: "Dashboard", icon: LayoutDashboard },
  { path: "/pos", match: ["/pos"], label: "POS", icon: ShoppingCart },
  { path: "/orders", match: ["/orders"], label: "Orders", icon: ClipboardList },
  { path: "/reports", match: ["/reports"], label: "Reports", icon: BarChart3 },
]

export function MobileBottomNav() {
  const location = useLocation()
  const cart = usePosStore((s) => s.cart)
  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0)

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-card/95 backdrop-blur-lg border-t border-border/60 px-2 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.25)]">
      {TABS.map((tab) => {
        const active = tab.match.includes(location.pathname)
        const Icon = tab.icon
        return (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={`relative flex flex-col items-center justify-center flex-1 h-12 rounded-2xl transition-all active:scale-95 ${
              active ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {active && (
              <span className="absolute inset-x-3 top-0.5 h-0.5 rounded-full bg-primary" />
            )}
            <div className="relative">
              <Icon className={`w-5 h-5 ${active ? "stroke-[2.4]" : "stroke-[1.9]"}`} />
              {tab.path === "/pos" && cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </div>
            <span className={`text-[11px] mt-0.5 ${active ? "font-bold" : "font-medium"}`}>
              {tab.label}
            </span>
          </NavLink>
        )
      })}
    </nav>
  )
}
