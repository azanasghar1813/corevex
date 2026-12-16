import { useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { Settings, MoreVertical, X, LogOut, ChefHat, UtensilsCrossed, Tags, UserSquare2, Grid2X2, History } from "lucide-react"
import { useAuthStore } from "../../store/authStore"

const PAGE_TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/dashboard": "Dashboard",
  "/pos": "Point of Sale",
  "/orders": "Orders History",
  "/reports": "Sales Reports",
  "/settings": "Settings",
  "/kds": "Kitchen Display",
  "/products": "Menu Products",
  "/categories": "Categories",
  "/customers": "Customers",
  "/tables": "Tables",
  "/activity-logs": "Activity Logs",
}

export function MobileTopBar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const [menuOpen, setMenuOpen] = useState(false)

  const title = PAGE_TITLES[location.pathname] || "Saffron & Ember"

  const extraLinks = [
    { path: "/tables", label: "Tables", icon: Grid2X2 },
    { path: "/kds", label: "Kitchen (KDS)", icon: ChefHat },
    { path: "/products", label: "Products", icon: UtensilsCrossed },
    { path: "/categories", label: "Categories", icon: Tags },
    { path: "/customers", label: "Customers", icon: UserSquare2 },
    { path: "/activity-logs", label: "Activity Logs", icon: History },
  ]

  return (
    <>
      <header className="md:hidden sticky top-0 z-30 h-14 px-3.5 flex items-center justify-between bg-card/90 backdrop-blur-md border-b border-border/50">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/receipt_logo.png"
            alt="Logo"
            className="w-8 h-8 rounded-lg object-contain bg-background/60 p-0.5 border border-border/40 shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-sm font-bold tracking-tight truncate leading-tight">{title}</h1>
            <p className="text-[11px] text-muted-foreground truncate leading-tight">
              Saffron &amp; Ember &bull; {user?.name || "Staff"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate("/settings")}
            aria-label="Settings"
            className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
              location.pathname === "/settings"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-secondary/70 text-foreground border-border/50 hover:bg-secondary"
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="More options"
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-secondary/70 text-foreground border border-border/50 hover:bg-secondary"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end">
          <div className="w-full bg-card rounded-t-3xl border-t border-border p-4 pb-7 space-y-3 animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between pb-2 border-b border-border/50">
              <div>
                <h2 className="text-base font-bold">More Modules</h2>
                <p className="text-xs text-muted-foreground">Optional management screens</p>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {extraLinks.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => {
                    navigate(item.path)
                    setMenuOpen(false)
                  }}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-secondary/60 border border-border/50 text-left hover:bg-secondary active:scale-[0.98] transition"
                >
                  <item.icon className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-sm font-medium truncate">{item.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false)
                logout()
                navigate("/login")
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-destructive/15 text-destructive font-semibold text-sm border border-destructive/30"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </>
  )
}
