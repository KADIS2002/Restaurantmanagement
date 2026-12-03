"use client"

import { useCallback } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { IndianRupee, ShoppingBag, Package, AlertTriangle, RefreshCw } from "lucide-react"
import { Item, Order } from "@/types"
import { formatINR } from "@/lib/currency"
import { getDashboardStats, getLatestOrders } from "@/lib/dashboard"
import { bestSellers } from "@/lib/analytics"
import { useCachedList, CACHE_KEYS } from "@/lib/useCachedList"
import { useToast } from "@/components/ToastProvider"
import AdminGuard from "@/components/AdminGuard"
import StatCard from "@/components/admin/StatCard"
import RevenueChart from "@/components/admin/RevenueChart"
import OrderTable from "@/components/OrderTable"

export default function AdminDashboard() {
  const ordersQuery = useCachedList<Order>("/api/orders", CACHE_KEYS.orders)
  const itemsQuery = useCachedList<Item>("/api/items", CACHE_KEYS.items)
  const orders = ordersQuery.data
  const items = itemsQuery.data
  const loading = ordersQuery.loading || itemsQuery.loading
  const error = ordersQuery.error || itemsQuery.error
  const lastUpdated = ordersQuery.lastUpdated || itemsQuery.lastUpdated
  const toast = useToast()

  const refresh = useCallback(() => {
    ordersQuery.refresh()
    itemsQuery.refresh()
  }, [ordersQuery, itemsQuery])

  async function updateStatus(
    orderId: number | string,
    field: "orderStatus" | "paymentStatus",
    value: boolean
  ) {
    const id = String(orderId)
    const current = orders.find((o) => String(o.id) === id)
    const previous = current?.[field] ?? !value
    const next = {
      orderStatus: field === "orderStatus" ? value : current?.orderStatus ?? false,
      paymentStatus: field === "paymentStatus" ? value : current?.paymentStatus ?? false,
    }
    ordersQuery.beginMutation()
    ordersQuery.setPending(orderId, next)
    ordersQuery.setData((prev) =>
      prev.map((o) => (String(o.id) === id ? { ...o, ...next } : o))
    )
    try {
      const res = await fetch("/api/update-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, ...next }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || data?.error) throw new Error(data?.error || "Update failed")
      const saved = data?.order
      if (saved && saved.id != null) {
        ordersQuery.setData((prev) =>
          prev.map((o) => (String(o.id) === id ? { ...o, ...saved } : o))
        )
        ordersQuery.setPending(orderId, saved)
      }
    } catch (e) {
      ordersQuery.setData((prev) =>
        prev.map((o) => (String(o.id) === id ? { ...o, [field]: previous } : o))
      )
      ordersQuery.clearPending(orderId)
      toast.warning(e instanceof Error ? e.message : "Update failed")
    } finally {
      ordersQuery.endMutation()
    }
  }

  const stats = getDashboardStats(orders, items)
  const recent = getLatestOrders(orders, 6)
  const top = bestSellers(orders, 5)
  const maxQty = top[0]?.qty ?? 1
  const updatedTime = lastUpdated
    ? lastUpdated.toLocaleTimeString("en-IN", { hour12: false })
    : "—"

  return (
    <AdminGuard>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif font-bold text-3xl text-text">Dashboard</h1>
            <p className="flex items-center gap-2 text-sm text-text-secondary mt-1">
              <span className="w-2 h-2 rounded-full bg-success" />
              Live from Google Sheet · updated {updatedTime}
            </p>
          </div>
          <button
            onClick={refresh}
            disabled={loading}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-card border border-border text-text font-medium text-sm hover:border-sage transition-all disabled:opacity-60"
          >
            <RefreshCw size={16} strokeWidth={2} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="rounded-2xl bg-card border border-danger/40 p-6 text-center">
            <p className="text-danger font-medium mb-3">{error}</p>
            <button
              onClick={refresh}
              className="h-10 px-5 rounded-lg bg-primary text-text-on-primary font-medium text-sm hover:bg-primary-hover transition-all"
            >
              Retry
            </button>
          </div>
        )}

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            index={0}
            label="Total Revenue"
            value={stats.revenue}
            format={(n) => formatINR(n)}
            caption={`${stats.approvedCount} approved orders`}
            icon={<IndianRupee size={18} strokeWidth={2} />}
            iconClass="text-success"
          />
          <StatCard
            index={1}
            label="Total Orders"
            value={orders.length}
            caption={`${stats.pendingCount} pending`}
            icon={<ShoppingBag size={18} strokeWidth={2} />}
          />
          <StatCard
            index={2}
            label="Total Products"
            value={items.length}
            caption="in your inventory"
            icon={<Package size={18} strokeWidth={2} />}
          />
          <StatCard
            index={3}
            label="Low Stock Alerts"
            value={stats.lowStockCount}
            caption={stats.lowStockCount === 0 ? "everything stocked" : "items need restocking"}
            icon={<AlertTriangle size={18} strokeWidth={2} />}
            iconClass="text-warning"
          />
        </div>

        {/* Revenue chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-2xl bg-card border border-border shadow-[0_2px_10px_rgba(48,35,28,0.05)] p-5"
        >
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-serif font-bold text-xl text-text">Revenue Analytics</h2>
            <Link href="/admin/analytics" className="text-sm font-semibold text-primary hover:underline">
              View analytics →
            </Link>
          </div>
          <RevenueChart orders={orders} />
        </motion.div>

        {/* Lower grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Recent orders */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif font-bold text-xl text-text">Recent Orders</h2>
              <Link href="/admin/orders" className="text-sm font-semibold text-primary hover:underline">
                All orders →
              </Link>
            </div>
            {loading ? (
              <div className="rounded-2xl bg-card border border-border p-6 space-y-3">
                <div className="h-4 w-full costa-skeleton rounded" />
                <div className="h-4 w-full costa-skeleton rounded" />
                <div className="h-4 w-2/3 costa-skeleton rounded" />
              </div>
            ) : (
              <OrderTable orders={recent} onUpdate={updateStatus} canEdit variant="light" />
            )}
          </div>

          {/* Best sellers */}
          <div className="rounded-2xl bg-card border border-border shadow-[0_2px_10px_rgba(48,35,28,0.05)] p-5">
            <h2 className="font-serif font-bold text-xl text-text mb-4">Best Selling Products</h2>
            {top.length === 0 ? (
              <p className="text-sm text-text-secondary py-8 text-center">No sales yet</p>
            ) : (
              <ul className="space-y-4">
                {top.map((p, i) => (
                  <motion.li
                    key={p.name}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.06 }}
                  >
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="font-medium text-text truncate">{p.name}</span>
                      <span className="text-text-secondary">{p.qty} sold</span>
                    </div>
                    <div className="h-2 rounded-full bg-primary-tint overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(p.qty / maxQty) * 100}%` }}
                        transition={{ duration: 0.8, delay: 0.2 + i * 0.06, ease: "easeOut" }}
                        className="h-full bg-sage"
                      />
                    </div>
                  </motion.li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </AdminGuard>
  )
}
