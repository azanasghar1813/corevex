import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  ShoppingCart,
  ClipboardList,
  BarChart3,
  TrendingUp,
  ShoppingBag,
  Clock,
  CheckCircle2,
  RefreshCw,
  ChevronRight,
  UtensilsCrossed,
} from "lucide-react"
import { dashboardService, type DashboardSummary } from "../../services/dashboardService"
import { useOrderStore } from "../../store/orderStore"

export function MobileDashboard() {
  const navigate = useNavigate()
  const { orders, syncOrdersFromBackend } = useOrderStore()
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    setLoading(true)
    try {
      const [sumRes] = await Promise.all([
        dashboardService.getSummary(),
        syncOrdersFromBackend(),
      ])
      setSummary((sumRes as any)?.data?.data || (sumRes as any)?.data || null)
    } catch {
      // keep fallback from store
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const todaySales = summary?.todaySales ?? 0
  const ordersCount = summary?.ordersCount ?? orders.length
  const activeCount = (summary?.preparing ?? 0) + (summary?.ready ?? 0)
  const completedCount = summary?.completed ?? 0

  const recentOrders = orders.slice(0, 6)

  return (
    <div className="space-y-4">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-card border border-primary/25 p-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">Today&apos;s Revenue</p>
          <h2 className="text-2xl font-black tracking-tight mt-0.5">
            Rs {Number(todaySales).toLocaleString()}
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            {ordersCount} total orders &bull; {completedCount} completed
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="w-10 h-10 rounded-xl bg-background/70 border border-border/60 flex items-center justify-center active:scale-95"
          aria-label="Refresh dashboard"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-primary" : ""}`} />
        </button>
      </div>

      {/* 2x2 KPI Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-card border border-border/60 p-3.5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-primary" />
          </div>
          <p className="text-xl font-extrabold mt-1.5">{ordersCount}</p>
        </div>

        <div className="rounded-2xl bg-card border border-border/60 p-3.5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">In Kitchen</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-xl font-extrabold mt-1.5">{activeCount}</p>
        </div>

        <div className="rounded-2xl bg-card border border-border/60 p-3.5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-xl font-extrabold mt-1.5">{completedCount}</p>
        </div>

        <div className="rounded-2xl bg-card border border-border/60 p-3.5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Avg Order</span>
            <TrendingUp className="w-4 h-4 text-sky-500" />
          </div>
          <p className="text-xl font-extrabold mt-1.5">
            Rs {Math.round(summary?.aov ?? 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => navigate("/pos")}
          className="flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-2xl bg-primary text-primary-foreground font-bold text-xs shadow-md active:scale-95 transition"
        >
          <ShoppingCart className="w-5 h-5" />
          New Order
        </button>
        <button
          type="button"
          onClick={() => navigate("/orders")}
          className="flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-2xl bg-card border border-border/60 font-semibold text-xs active:scale-95 transition"
        >
          <ClipboardList className="w-5 h-5 text-sky-500" />
          Orders
        </button>
        <button
          type="button"
          onClick={() => navigate("/reports")}
          className="flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-2xl bg-card border border-border/60 font-semibold text-xs active:scale-95 transition"
        >
          <BarChart3 className="w-5 h-5 text-emerald-500" />
          Reports
        </button>
      </div>

      {/* Recent Orders */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">Recent Orders</h3>
          <button
            type="button"
            onClick={() => navigate("/orders")}
            className="text-xs font-semibold text-primary flex items-center gap-0.5"
          >
            See all <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <div className="rounded-2xl bg-card border border-border/60 p-6 text-center text-muted-foreground text-xs">
            <UtensilsCrossed className="w-7 h-7 mx-auto mb-2 opacity-50" />
            No orders yet today. Tap &ldquo;New Order&rdquo; to start billing!
          </div>
        ) : (
          <div className="space-y-2">
            {recentOrders.map((o: any) => (
              <div
                key={o.id}
                onClick={() => navigate("/orders")}
                className="rounded-2xl bg-card border border-border/60 p-3.5 flex items-center justify-between active:scale-[0.99] transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">#{o.orderNumber || o.order_number || o.id?.slice(0, 6)}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground font-medium">
                      {o.orderType || o.order_type || "Dine In"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {o.customerName || (o.tableNumber ? `Table ${o.tableNumber}` : "Walk-in")} &bull;{" "}
                    {o.items?.length || 0} items
                  </p>
                </div>
                <div className="text-right shrink-0 ml-2">
                  <p className="text-sm font-extrabold">Rs {Number(o.total ?? o.grand_total ?? 0).toLocaleString()}</p>
                  <span
                    className={`inline-block text-[10px] font-bold uppercase mt-0.5 ${
                      o.status === "Completed" ? "text-emerald-500" : "text-amber-500"
                    }`}
                  >
                    {o.status || "Active"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
