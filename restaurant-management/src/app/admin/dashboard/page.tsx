"use client"

import { useCallback } from "react"
import Link from "next/link"
import {
  IndianRupee,
  Clock,
  AlertTriangle,
  Coffee,
  RefreshCw,
} from "lucide-react"
import { Item, Order } from "@/types"
import { formatINR } from "@/lib/currency"
import {
  getDashboardStats,
  getLatestOrders,
  getOrderStatus,
  LOW_STOCK_THRESHOLD,
  OrderStatus,
} from "@/lib/dashboard"
import { useCachedList, CACHE_KEYS } from "@/lib/useCachedList"
import { useToast } from "@/components/ToastProvider"
import AdminGuard from "@/components/AdminGuard"

const STATUS_STYLES: Record<
  OrderStatus,
  { bg: string; text: string; dot: string; label: string }
> = {
  approved: {
    bg: "bg-[rgba(52,211,153,0.15)]",
    text: "text-[#047857]",
    dot: "bg-[#047857]",
    label: "Approved",
  },
  pending: {
    bg: "bg-[rgba(251,191,36,0.15)]",
    text: "text-[#B45309]",
    dot: "bg-[#B45309]",
    label: "Pending",
  },
  rejected: {
    bg: "bg-[rgba(248,113,113,0.15)]",
    text: "text-[#B91C1C]",
    dot: "bg-[#B91C1C]",
    label: "Rejected",
  },
}

function StatusPill({ status }: { status: OrderStatus }) {
  const s = STATUS_STYLES[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-sans font-bold uppercase tracking-tighter border border-black/5 ${s.bg} ${s.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  )
}

function StatCard({
  label,
  value,
  caption,
  icon,
  iconClass,
}: {
  label: string
  value: string
  caption: string
  icon: React.ReactNode
  iconClass: string
}) {
  return (
    <div className="rounded-[20px] bg-admin-card-bg border border-border-on-page shadow-[0_8px_24px_rgba(26,26,28,0.08)] p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <span className="text-xs font-sans font-semibold uppercase tracking-wider text-text-muted-on-page">
          {label}
        </span>
        <span className={iconClass}>{icon}</span>
      </div>
      <div className="font-serif font-bold text-3xl text-text-on-page leading-none">
        {value}
      </div>
      <div className="text-xs text-text-muted-on-page">{caption}</div>
    </div>
  )
}

function StatSkeleton() {
  return (
    <div className="rounded-[20px] bg-admin-card-bg border border-border-on-page shadow-[0_8px_24px_rgba(26,26,28,0.08)] p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className="h-3 w-20 rounded bg-menu-card-disabled-bg" />
        <div className="h-4 w-4 rounded bg-menu-card-disabled-bg" />
      </div>
      <div className="h-8 w-24 rounded bg-menu-card-disabled-bg" />
      <div className="h-3 w-28 rounded bg-menu-card-disabled-bg" />
    </div>
  )
}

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
      orderStatus:
        field === "orderStatus" ? value : current?.orderStatus ?? false,
      paymentStatus:
        field === "paymentStatus" ? value : current?.paymentStatus ?? false,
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
      if (!res.ok || data?.error) {
        throw new Error(data?.error || "Update failed")
      }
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
  const latest = getLatestOrders(orders, 6)
  const updatedTime = lastUpdated
    ? lastUpdated.toLocaleTimeString("en-IN", { hour12: false })
    : "—"

  return (
    <AdminGuard>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif font-bold text-3xl text-text-on-page">
              Dashboard
            </h1>
            <p className="flex items-center gap-2 text-sm text-text-muted-on-page mt-1">
              <span className="w-2 h-2 rounded-full bg-success" />
              Live from Google Sheet · updated {updatedTime}
            </p>
          </div>
          <button
            onClick={refresh}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-admin-card-bg border border-border-on-page text-text-on-page font-sans font-medium text-sm hover:bg-bg transition-all disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            <RefreshCw
              size={16}
              strokeWidth={2}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-[20px] bg-admin-card-bg border border-danger/40 shadow-[0_8px_24px_rgba(26,26,28,0.08)] p-6 text-center">
            <p className="text-[#B91C1C] font-medium mb-3">{error}</p>
            <button
              onClick={refresh}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-text-on-primary font-sans font-medium text-sm hover:bg-primary-hover transition-all"
            >
              <RefreshCw size={16} strokeWidth={2} />
              Retry
            </button>
          </div>
        )}

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? (
            <>
              <StatSkeleton />
              <StatSkeleton />
              <StatSkeleton />
              <StatSkeleton />
            </>
          ) : (
            <>
              <StatCard
                label="Revenue"
                value={formatINR(stats.revenue)}
                caption={`${stats.approvedCount} approved orders`}
                icon={<IndianRupee size={18} strokeWidth={2} />}
                iconClass="text-success"
              />
              <StatCard
                label="Pending"
                value={String(stats.pendingCount)}
                caption="waiting for approval"
                icon={<Clock size={18} strokeWidth={2} />}
                iconClass="text-primary"
              />
              <StatCard
                label="Unpaid (approved)"
                value={formatINR(stats.unpaidApproved)}
                caption={`${formatINR(stats.paidApproved)} already paid`}
                icon={<AlertTriangle size={18} strokeWidth={2} />}
                iconClass="text-danger"
              />
              <StatCard
                label="Low stock"
                value={String(stats.lowStockCount)}
                caption={
                  stats.lowStockCount === 0
                    ? "everything stocked"
                    : "items need restocking"
                }
                icon={<Coffee size={18} strokeWidth={2} />}
                iconClass="text-text-muted-on-page"
              />
            </>
          )}
        </div>

        {/* Lower cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* Latest orders */}
          <div className="lg:col-span-2 rounded-[20px] bg-admin-card-bg border border-border-on-page shadow-[0_8px_24px_rgba(26,26,28,0.08)] flex flex-col">
            <div className="flex items-center justify-between p-5">
              <div>
                <h2 className="font-serif font-bold text-xl text-text-on-page">
                  Latest orders
                </h2>
                <p className="text-xs text-text-muted-on-page mt-0.5">
                  Newest first
                </p>
              </div>
              <Link
                href="/admin/orders"
                className="text-sm font-sans font-semibold text-admin-active-text hover:underline"
              >
                All orders →
              </Link>
            </div>
            <div className="h-px bg-menu-card-disabled-bg" />
            <div className="flex-1">
              {loading ? (
                <div className="p-5 space-y-3">
                  <div className="h-4 w-full rounded bg-menu-card-disabled-bg" />
                  <div className="h-4 w-full rounded bg-menu-card-disabled-bg" />
                  <div className="h-4 w-2/3 rounded bg-menu-card-disabled-bg" />
                </div>
              ) : latest.length === 0 ? (
                <p className="text-center text-text-muted-on-page py-16">
                  No orders yet
                </p>
              ) : (
                <ul>
                  {latest.map((order) => {
                    const status = getOrderStatus(order)
                    return (
                      <li
                        key={order.id}
                        className="flex items-center justify-between gap-3 px-5 py-3 border-b border-menu-card-disabled-bg last:border-b-0 hover:bg-bg transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs text-text-muted-on-page">
                            #{order.id}
                          </div>
                          <div className="text-sm font-medium text-text-on-page truncate">
                            {order.itemName}{" "}
                            <span className="text-text-muted-on-page">
                              × {order.qty}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-sm font-semibold text-text-on-page">
                            {formatINR(order.total)}
                          </span>
                          <StatusPill status={status} />
                          {status === "pending" && (
                            <button
                              onClick={() =>
                                updateStatus(order.id, "orderStatus", true)
                              }
                              className="text-xs font-sans font-semibold text-admin-active-text hover:underline"
                            >
                              Approve
                            </button>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Low stock */}
          <div className="lg:col-span-1 rounded-[20px] bg-admin-card-bg border border-border-on-page shadow-[0_8px_24px_rgba(26,26,28,0.08)] flex flex-col">
            <div className="flex items-center justify-between p-5">
              <div>
                <h2 className="font-serif font-bold text-xl text-text-on-page">
                  Low stock
                </h2>
                <p className="text-xs text-text-muted-on-page mt-0.5">
                  {LOW_STOCK_THRESHOLD} units or fewer
                </p>
              </div>
              <Link
                href="/admin/items"
                className="text-sm font-sans font-semibold text-admin-active-text hover:underline"
              >
                Items
              </Link>
            </div>
            <div className="h-px bg-menu-card-disabled-bg" />
            <div className="flex-1">
              {loading ? (
                <div className="p-5 space-y-3">
                  <div className="h-4 w-full rounded bg-menu-card-disabled-bg" />
                  <div className="h-4 w-3/4 rounded bg-menu-card-disabled-bg" />
                </div>
              ) : stats.lowStockItems.length === 0 ? (
                <p className="text-center text-text-muted-on-page py-16 px-6">
                  Every item is stocked above {LOW_STOCK_THRESHOLD} units.
                </p>
              ) : (
                <ul>
                  {stats.lowStockItems.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 px-5 py-3 border-b border-menu-card-disabled-bg last:border-b-0 hover:bg-bg transition-colors"
                    >
                      <span className="text-sm font-medium text-text-on-page truncate">
                        {item.name}
                      </span>
                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-sans font-bold uppercase tracking-tighter border border-black/5 ${
                          Number(item.stock) <= 0
                            ? "bg-[rgba(248,113,113,0.15)] text-[#B91C1C]"
                            : "bg-[rgba(251,191,36,0.15)] text-[#B45309]"
                        }`}
                      >
                        {Number(item.stock) <= 0
                          ? "Sold out"
                          : `${item.stock} left`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminGuard>
  )
}