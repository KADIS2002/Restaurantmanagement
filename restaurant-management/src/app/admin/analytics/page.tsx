"use client"

import { useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import { IndianRupee, ShoppingBag, TrendingUp, Package } from "lucide-react"
import { Order } from "@/types"
import { formatINR } from "@/lib/currency"
import { filterByPeriod, totalRevenue, bestSellers, Period } from "@/lib/analytics"
import { useCachedList, CACHE_KEYS } from "@/lib/useCachedList"
import AdminGuard from "@/components/AdminGuard"
import StatCard from "@/components/admin/StatCard"
import RevenueChart from "@/components/admin/RevenueChart"

const PERIODS: { key: Period; label: string }[] = [
  { key: "week", label: "This week" },
  { key: "month", label: "This month" },
  { key: "all", label: "All time" },
]

export default function AnalyticsPage() {
  const { data: orders, loading } = useCachedList<Order>("/api/orders", CACHE_KEYS.orders)
  const [period, setPeriod] = useState<Period>("month")
  const [now, setNow] = useState<number | null>(null)

  useEffect(() => {
    setNow(Date.now())
  }, [])

  const scoped = useMemo(
    () => filterByPeriod(orders, period, now ?? undefined),
    [orders, period, now]
  )
  const revenue = totalRevenue(scoped)
  const orderCount = scoped.length
  const units = scoped.reduce((s, o) => s + Number(o.qty || 0), 0)
  const avg = orderCount > 0 ? revenue / orderCount : 0
  const top = bestSellers(scoped, 5)
  const maxQty = top[0]?.qty ?? 1

  return (
    <AdminGuard>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif font-bold text-3xl text-text">Analytics</h1>
            <p className="text-sm text-text-secondary mt-1">Sales performance at a glance</p>
          </div>
          <div className="inline-flex bg-card border border-border rounded-lg p-1">
            {PERIODS.map((p) => (
              <button
                key={p.key}
                onClick={() => setPeriod(p.key)}
                className="relative px-4 py-1.5 text-sm font-medium"
              >
                {period === p.key && (
                  <motion.span
                    layoutId="period-pill"
                    className="absolute inset-0 rounded-md bg-primary"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className={`relative z-10 ${period === p.key ? "text-white" : "text-text-secondary"}`}>
                  {p.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard index={0} label="Revenue" value={revenue} format={(n) => formatINR(n)} caption="approved orders" icon={<IndianRupee size={18} />} iconClass="text-success" />
          <StatCard index={1} label="Orders" value={orderCount} caption="in period" icon={<ShoppingBag size={18} />} />
          <StatCard index={2} label="Avg Order Value" value={avg} format={(n) => formatINR(n)} caption="per order" icon={<TrendingUp size={18} />} />
          <StatCard index={3} label="Units Sold" value={units} caption="items" icon={<Package size={18} />} />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="rounded-2xl bg-card border border-border shadow-[0_2px_10px_rgba(48,35,28,0.05)] p-5"
        >
          <h2 className="font-serif font-bold text-xl text-text mb-2">Revenue Over Time</h2>
          {loading ? (
            <div className="h-[260px] costa-skeleton rounded" />
          ) : (
            <RevenueChart orders={scoped} />
          )}
        </motion.div>

        <div className="rounded-2xl bg-card border border-border shadow-[0_2px_10px_rgba(48,35,28,0.05)] p-5">
          <h2 className="font-serif font-bold text-xl text-text mb-4">Best Selling Products</h2>
          {top.length === 0 ? (
            <p className="text-sm text-text-secondary py-8 text-center">No sales in this period</p>
          ) : (
            <ul className="space-y-4">
              {top.map((p, i) => (
                <li key={p.name}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium text-text truncate">{p.name}</span>
                    <span className="text-text-secondary">{p.qty} sold · {formatINR(p.revenue)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-primary-tint overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(p.qty / maxQty) * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.1 + i * 0.06, ease: "easeOut" }}
                      className="h-full bg-sage"
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AdminGuard>
  )
}
