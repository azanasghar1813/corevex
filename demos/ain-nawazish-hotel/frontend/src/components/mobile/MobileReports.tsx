import { useEffect, useState } from "react"
import { RefreshCw, TrendingUp, ShoppingBag, Banknote, CreditCard } from "lucide-react"
import { fetchReportSummary, fetchDetailedSales, type ReportSummary, type DetailedSaleRow } from "../../api/reportApi"

const RANGES = [
  { label: "Today", value: "Today" },
  { label: "7 Days", value: "Last 7 Days" },
  { label: "30 Days", value: "Last 30 Days" },
]

export function MobileReports() {
  const [range, setRange] = useState("Today")
  const [summary, setSummary] = useState<ReportSummary | null>(null)
  const [topItems, setTopItems] = useState<DetailedSaleRow[]>([])
  const [loading, setLoading] = useState(true)

  const loadReports = async (dateFilter: string) => {
    setLoading(true)
    try {
      const [sumData, detData] = await Promise.all([
        fetchReportSummary({ dateFilter }),
        fetchDetailedSales({ dateFilter }),
      ])
      setSummary(sumData)
      setTopItems([...(detData || [])].sort((a, b) => (b.net || 0) - (a.net || 0)).slice(0, 8))
    } catch {
      // ignore on transient offline
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReports(range)
  }, [range])

  const netSales = summary?.netSales ?? 0
  const cashSales = summary?.cashSales ?? 0
  const digitalSales = summary?.digitalSales ?? 0

  return (
    <div className="space-y-4">
      {/* Range Pills */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-2">
          {RANGES.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRange(r.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                range === r.value
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border/60"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => loadReports(range)}
          className="w-9 h-9 rounded-xl bg-card border border-border/60 flex items-center justify-center"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-primary" : ""}`} />
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-card border border-border/60 p-3.5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Net Sales</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-xl font-black mt-1">Rs {Number(netSales).toLocaleString()}</p>
        </div>

        <div className="rounded-2xl bg-card border border-border/60 p-3.5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Orders</span>
            <ShoppingBag className="w-4 h-4 text-primary" />
          </div>
          <p className="text-xl font-black mt-1">{summary?.ordersCount ?? 0}</p>
        </div>

        <div className="rounded-2xl bg-card border border-border/60 p-3.5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Cash</span>
            <Banknote className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-lg font-extrabold mt-1">Rs {Number(cashSales).toLocaleString()}</p>
        </div>

        <div className="rounded-2xl bg-card border border-border/60 p-3.5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Digital / Card</span>
            <CreditCard className="w-4 h-4 text-sky-500" />
          </div>
          <p className="text-lg font-extrabold mt-1">Rs {Number(digitalSales).toLocaleString()}</p>
        </div>
      </div>

      {/* Top Selling Items */}
      <div className="rounded-2xl bg-card border border-border/60 p-4 space-y-3">
        <h3 className="text-sm font-bold">Top Selling Items</h3>
        {topItems.length === 0 ? (
          <p className="text-xs text-muted-foreground py-4 text-center">No sales recorded in this period.</p>
        ) : (
          <div className="space-y-2.5">
            {topItems.map((item, i) => (
              <div key={`${item.product_id}-${i}`} className="flex items-center justify-between text-sm">
                <div className="min-w-0 pr-2">
                  <p className="font-semibold truncate">{item.product_name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {item.qty} sold &bull; {item.sub_category || item.main_category}
                  </p>
                </div>
                <span className="font-extrabold shrink-0">Rs {Number(item.net || 0).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
