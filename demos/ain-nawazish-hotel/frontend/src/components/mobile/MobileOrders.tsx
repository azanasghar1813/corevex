import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Search, RefreshCw, Clock, CheckCircle2, XCircle, Pencil, X } from "lucide-react"
import { useOrderStore, type Order } from "../../store/orderStore"
import { usePosStore } from "../../store/posStore"

const FILTERS = ["All", "Active", "Completed", "Cancelled"] as const

export function MobileOrders() {
  const navigate = useNavigate()
  const { orders, syncOrdersFromBackend } = useOrderStore()
  const { loadOrderForEdit } = usePosStore()
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All")
  const [query, setQuery] = useState("")
  const [refreshing, setRefreshing] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  const refresh = async () => {
    setRefreshing(true)
    try {
      await syncOrdersFromBackend()
    } finally {
      setRefreshing(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  const filtered = useMemo(() => {
    return orders.filter((o: any) => {
      const st = o.status === "Completed" ? "Completed" : o.status === "Cancelled" || o.status === "Refunded" ? "Cancelled" : "Active"
      if (filter !== "All" && st !== filter) return false
      if (!query.trim()) return true
      const q = query.toLowerCase()
      return (
        String(o.orderNumber || o.order_number || "").toLowerCase().includes(q) ||
        String(o.customerName || "").toLowerCase().includes(q) ||
        String(o.tableNumber || "").toLowerCase().includes(q)
      )
    })
  }, [orders, filter, query])

  const handleEditInPos = async (order: any) => {
    await loadOrderForEdit(order)
    setSelectedOrder(null)
    navigate("/pos")
  }

  return (
    <div className="space-y-3.5">
      {/* Search & Refresh */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order #, table, customer..."
            className="w-full h-10 pl-9 pr-3 rounded-xl bg-card border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
        <button
          type="button"
          onClick={refresh}
          className="w-10 h-10 rounded-xl bg-card border border-border/60 flex items-center justify-center shrink-0"
          aria-label="Refresh orders"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin text-primary" : ""}`} />
        </button>
      </div>

      {/* Status Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
              filter === f
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-border/60"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-card border border-border/60 p-8 text-center text-sm text-muted-foreground">
          No orders found.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((o: any) => {
            const isCompleted = o.status === "Completed"
            const isCancelled = o.status === "Cancelled" || o.status === "Refunded"
            return (
              <div
                key={o.id}
                onClick={() => setSelectedOrder(o)}
                className="rounded-2xl bg-card border border-border/60 p-3.5 space-y-2 active:scale-[0.99] transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold">
                        #{o.orderNumber || o.order_number || o.id?.slice(0, 6)}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-secondary font-medium">
                        {o.orderType || o.order_type || "Dine In"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {o.tableNumber ? `Table ${o.tableNumber}` : o.customerName || "Walk-in"} &bull;{" "}
                      {o.items?.length || 0} items
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-extrabold">
                      Rs {Number(o.total ?? o.grand_total ?? 0).toLocaleString()}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold mt-0.5 ${
                        isCompleted
                          ? "text-emerald-500"
                          : isCancelled
                          ? "text-destructive"
                          : "text-amber-500"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : isCancelled ? (
                        <XCircle className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {o.status || "Active"}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Order Detail Bottom Sheet */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end">
          <div className="w-full max-h-[82vh] bg-card rounded-t-3xl border-t border-border p-4 pb-7 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-border/50">
              <div>
                <h3 className="text-base font-extrabold">
                  Order #{(selectedOrder as any).orderNumber || (selectedOrder as any).order_number}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {(selectedOrder as any).orderType || "Dine In"} &bull; {(selectedOrder as any).paymentStatus || "Unpaid"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-2 flex-1 pr-1">
              {((selectedOrder as any).items || []).map((item: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between text-sm py-1.5 border-b border-border/30">
                  <div>
                    <span className="font-semibold">{item.quantity}x </span>
                    <span>{item.name || item.product_name}</span>
                  </div>
                  <span className="font-bold">
                    Rs {Number((item.price || item.unit_price || 0) * (item.quantity || 1)).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-border/50 flex items-center justify-between">
              <span className="text-sm font-semibold text-muted-foreground">Grand Total</span>
              <span className="text-lg font-black">
                Rs {Number((selectedOrder as any).total ?? (selectedOrder as any).grand_total ?? 0).toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleEditInPos(selectedOrder)}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm flex items-center justify-center gap-2"
            >
              <Pencil className="w-4 h-4" />
              Open / Edit in POS
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
