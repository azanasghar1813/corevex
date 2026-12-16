import { useEffect, useMemo, useState } from "react"
import { Search, Plus, Minus, ShoppingCart, Trash2, X, Check, Loader2 } from "lucide-react"
import { menuService } from "../../services/menuService"
import { usePosStore } from "../../store/posStore"
import { toast } from "../../store/toastStore"

export function MobilePOS() {
  const {
    cart,
    orderType,
    tableNumber,
    setOrderType,
    setTableNumber,
    addToCart,
    updateQuantity,
    removeFromCart,
    completeOrder,
    clearCart,
    getSubtotal,
    getGrandTotal,
    fetchDraftOrder,
  } = usePosStore()

  const [categories, setCategories] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCat, setActiveCat] = useState("All")
  const [search, setSearch] = useState("")
  const [cartOpen, setCartOpen] = useState(false)
  const [variantProduct, setVariantProduct] = useState<any>(null)
  const [paymentMethod, setPaymentMethod] = useState<"Cash" | "QR" | "Later">("Cash")
  const [discount, setDiscount] = useState("")
  const [placing, setPlacing] = useState(false)

  useEffect(() => {
    fetchDraftOrder().catch(() => {})
    const loadMenu = async () => {
      setLoading(true)
      try {
        const [catRes, prodRes]: any[] = await Promise.all([
          menuService.getCategories(),
          menuService.getProducts({ limit: 500 }),
        ])
        const catList = catRes?.data?.data || catRes?.data || catRes || []
        const prodList = prodRes?.data?.data?.items || prodRes?.data?.data || prodRes?.data || prodRes || []
        setCategories(Array.isArray(catList) ? catList : [])
        setProducts(Array.isArray(prodList) ? prodList : [])
      } catch {
        toast.error("Failed to load menu")
      } finally {
        setLoading(false)
      }
    }
    loadMenu()
  }, [])

  const visibleCategories = useMemo(() => {
    const names = categories
      .filter((c) => c.visibility !== "HIDDEN" && c.lifecycle_state !== "ARCHIVED")
      .map((c) => c.name)
    return ["All", ...Array.from(new Set(names))]
  }, [categories])

  const catMap = useMemo(() => {
    const m = new Map<string, string>()
    categories.forEach((c) => m.set(c.id, c.name))
    return m
  }, [categories])

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (p.lifecycle_state === "ARCHIVED" || p.visibility === "HIDDEN") return false
      const cName = p.category_name || catMap.get(p.category_id) || ""
      if (activeCat !== "All" && cName !== activeCat) return false
      if (!search.trim()) return true
      const q = search.toLowerCase()
      return (
        String(p.name || "").toLowerCase().includes(q) ||
        String(p.product_code || "").toLowerCase().includes(q)
      )
    })
  }, [products, activeCat, search, catMap])

  const handleProductTap = async (product: any) => {
    if (Array.isArray(product.variants) && product.variants.length > 0) {
      setVariantProduct(product)
      return
    }
    await addToCart(product, 1)
    toast.success(`Added ${product.name}`)
  }

  const handleVariantSelect = async (product: any, variant: any) => {
    await addToCart(
      {
        ...product,
        price: variant.price ?? product.price,
        variant_id: variant.id,
        variant_name: variant.name,
      },
      1,
      [{ id: variant.id, name: variant.name, price: variant.price ?? product.price }]
    )
    setVariantProduct(null)
    toast.success(`Added ${product.name} (${variant.name})`)
  }

  const totalItems = cart.reduce((sum, i) => sum + (i.quantity || 1), 0)
  const subtotal = getSubtotal()
  const discountNum = Math.max(0, Number(discount) || 0)
  const finalTotal = Math.max(0, getGrandTotal() - discountNum)

  const handlePlaceOrder = async () => {
    if (cart.length === 0 || placing) return
    setPlacing(true)
    try {
      const payments =
        paymentMethod === "Later"
          ? []
          : [{ method: paymentMethod, amount: finalTotal }]
      const res = await completeOrder(payments, discountNum, false)
      if (res.success) {
        toast.success("Order placed successfully!")
        setCartOpen(false)
        setDiscount("")
      } else {
        toast.error("Could not place order")
      }
    } catch {
      toast.error("Failed to place order")
    } finally {
      setPlacing(false)
    }
  }

  return (
    <div className="p-3.5 pb-28 space-y-3">
      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search burgers, pizza, deals, drinks..."
          className="w-full h-11 pl-10 pr-3 rounded-2xl bg-card border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {visibleCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCat(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
              activeCat === cat
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-card text-muted-foreground border-border/60"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center text-muted-foreground gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span className="text-xs">Loading menu...</span>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-2xl bg-card border border-border/60 p-8 text-center text-sm text-muted-foreground">
          No menu items match &ldquo;{search}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          {filteredProducts.map((p) => {
            const hasVariants = Array.isArray(p.variants) && p.variants.length > 0
            const displayPrice = hasVariants
              ? Math.min(...p.variants.map((v: any) => Number(v.price || 0)))
              : Number(p.price || 0)
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleProductTap(p)}
                className="text-left rounded-2xl bg-card border border-border/60 p-3 flex flex-col justify-between gap-2 active:scale-[0.97] transition hover:border-primary/40"
              >
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {p.category_name || catMap.get(p.category_id) || "Menu"}
                  </span>
                  <h4 className="text-sm font-bold leading-snug mt-0.5 line-clamp-2">{p.name}</h4>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm font-black text-primary">
                    {hasVariants ? `From Rs ${displayPrice}` : `Rs ${displayPrice}`}
                  </span>
                  <span className="w-7 h-7 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
                    <Plus className="w-4 h-4" />
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* Floating Cart Bar (above Bottom Nav) */}
      {totalItems > 0 && (
        <div className="fixed bottom-[72px] inset-x-3.5 z-30">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="w-full h-13 py-3 px-4 rounded-2xl bg-primary text-primary-foreground shadow-xl flex items-center justify-between font-bold active:scale-[0.99] transition"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-primary-foreground/20 flex items-center justify-center text-xs font-extrabold">
                {totalItems}
              </span>
              <span className="text-sm">View Cart &amp; Checkout</span>
            </div>
            <span className="text-sm font-black">Rs {Number(finalTotal).toLocaleString()}</span>
          </button>
        </div>
      )}

      {/* Variant Selector Sheet */}
      {variantProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end">
          <div className="w-full bg-card rounded-t-3xl border-t border-border p-4 pb-7 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border/50">
              <div>
                <h3 className="text-base font-extrabold">{variantProduct.name}</h3>
                <p className="text-xs text-muted-foreground">Select size / option</p>
              </div>
              <button
                type="button"
                onClick={() => setVariantProduct(null)}
                className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {variantProduct.variants.map((v: any) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleVariantSelect(variantProduct, v)}
                  className="w-full flex items-center justify-between p-3.5 rounded-xl bg-secondary/60 border border-border/50 active:scale-[0.99]"
                >
                  <span className="font-bold text-sm">{v.name}</span>
                  <span className="font-black text-sm text-primary">Rs {Number(v.price || 0).toLocaleString()}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Cart & Checkout Sheet */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end">
          <div className="w-full max-h-[88vh] bg-card rounded-t-3xl border-t border-border p-4 pb-7 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-border/50">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-primary" />
                <h3 className="text-base font-extrabold">Current Order ({totalItems})</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => clearCart()}
                  className="text-xs text-destructive font-semibold px-2 py-1"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Order Type */}
            <div className="grid grid-cols-3 gap-2">
              {(["Dine In", "Takeaway", "Delivery"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setOrderType(t)}
                  className={`py-2 rounded-xl text-xs font-bold border transition ${
                    orderType === t
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary/50 text-muted-foreground border-border/50"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {orderType === "Dine In" && (
              <input
                type="text"
                value={tableNumber || ""}
                onChange={(e) => setTableNumber(e.target.value || null)}
                placeholder="Table # (optional, e.g. T-04)"
                className="w-full h-9 px-3 rounded-xl bg-background border border-border/60 text-xs"
              />
            )}

            {/* Cart Items */}
            <div className="overflow-y-auto space-y-2 flex-1 pr-1">
              {cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-secondary/40 border border-border/40"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Rs {Number(item.price || 0).toLocaleString()} each
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        item.quantity > 1
                          ? updateQuantity(item.cartItemId, item.quantity - 1)
                          : removeFromCart(item.cartItemId)
                      }
                      className="w-7 h-7 rounded-lg bg-card border border-border/60 flex items-center justify-center"
                    >
                      {item.quantity > 1 ? <Minus className="w-3.5 h-3.5" /> : <Trash2 className="w-3.5 h-3.5 text-destructive" />}
                    </button>
                    <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                      className="w-7 h-7 rounded-lg bg-card border border-border/60 flex items-center justify-center"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Discount & Payment */}
            <div className="space-y-2 pt-2 border-t border-border/50">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  placeholder="Discount (Rs)"
                  className="w-1/2 h-9 px-3 rounded-xl bg-background border border-border/60 text-xs"
                />
                <div className="w-1/2 grid grid-cols-3 gap-1">
                  {(["Cash", "QR", "Later"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`h-9 rounded-xl text-[11px] font-bold border ${
                        paymentMethod === m
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-secondary/60 text-muted-foreground border-border/50"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal: Rs {Number(subtotal).toLocaleString()}</span>
                <span className="text-lg font-black">Total: Rs {Number(finalTotal).toLocaleString()}</span>
              </div>

              <button
                type="button"
                disabled={placing}
                onClick={handlePlaceOrder}
                className="w-full py-3.5 rounded-2xl bg-primary text-primary-foreground font-extrabold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {placing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {placing ? "Placing Order..." : `Place Order • Rs ${Number(finalTotal).toLocaleString()}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
