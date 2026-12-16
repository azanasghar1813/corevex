import { Outlet, useLocation } from "react-router-dom"
import Sidebar from "../components/Sidebar"
import TopNavbar from "../components/TopNavbar"
import { MobileTopBar } from "../components/mobile/MobileTopBar"
import { MobileBottomNav } from "../components/mobile/MobileBottomNav"

export default function DashboardLayout() {
  const location = useLocation()
  const isPOS = location.pathname === "/pos"

  return (
    <div className="flex h-screen bg-background overflow-hidden text-foreground">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex">
        <Sidebar />
      </div>

      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        {/* Desktop TopNavbar */}
        <div className="hidden md:block">
          <TopNavbar />
        </div>

        {/* Mobile Top App Bar */}
        <MobileTopBar />

        <main
          className={`flex-1 ${
            isPOS
              ? "overflow-y-auto md:overflow-hidden pb-20 md:pb-0"
              : "overflow-y-auto p-3.5 pb-20 md:p-6 md:pb-6"
          } bg-background/95 backdrop-blur-sm`}
        >
          <Outlet />
        </main>

        {/* Mobile Bottom Navigation (4 Main Screens) */}
        <MobileBottomNav />
      </div>
    </div>
  )
}
