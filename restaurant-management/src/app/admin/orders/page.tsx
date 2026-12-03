"use client"

import { Order } from "@/types"
import OrderTable from "@/components/OrderTable"
import AdminGuard from "@/components/AdminGuard"
import { useCachedList, CACHE_KEYS } from "@/lib/useCachedList"
import { sortOrdersNewestFirst } from "@/lib/dashboard"
import { useToast } from "@/components/ToastProvider"

export default function AdminOrdersPage() {
  const {
    data: orders,
    loading,
    error,
    refresh,
    setData: setOrders,
    beginMutation,
    endMutation,
    setPending,
    clearPending,
  } = useCachedList<Order>("/api/orders", CACHE_KEYS.orders)
  const toast = useToast()

  async function updateStatus(
    orderId: number | string,
    field: "orderStatus" | "paymentStatus",
    value: boolean
  ) {
    const id = String(orderId)
    const current = orders.find((o) => String(o.id) === id)
    const previous = current?.[field] ?? !value
    // The Apps Script updateOrder writes BOTH columns, so send the full
    // current state with only the changed field applied — otherwise the
    // untouched field is reset to false (e.g. Mark Paid un-approving).
    const next = {
      orderStatus:
        field === "orderStatus" ? value : current?.orderStatus ?? false,
      paymentStatus:
        field === "paymentStatus" ? value : current?.paymentStatus ?? false,
    }

    beginMutation()
    setPending(orderId, next)
    setOrders((prev) =>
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
      // Server response is the source of truth when it echoes the saved order.
      const saved = data?.order
      if (saved && saved.id != null) {
        setOrders((prev) =>
          prev.map((o) => (String(o.id) === id ? { ...o, ...saved } : o))
        )
        setPending(orderId, saved)
      }
    } catch (e) {
      // Roll back the optimistic change and clear the pending guard.
      setOrders((prev) =>
        prev.map((o) => (String(o.id) === id ? { ...o, [field]: previous } : o))
      )
      clearPending(orderId)
      toast.warning(e instanceof Error ? e.message : "Update failed")
    } finally {
      endMutation()
    }
  }

  return (
    <AdminGuard>
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="font-serif font-bold text-2xl text-text-on-page">
              Orders
            </h1>
            <p className="text-text-muted-on-page mt-1">
              Approving an order deducts stock. Un-approving restores it.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-border-on-page bg-admin-card-bg shadow-[0_8px_24px_rgba(26,26,28,0.08)] p-6 space-y-3">
            <div className="h-4 w-full rounded bg-menu-card-disabled-bg" />
            <div className="h-4 w-full rounded bg-menu-card-disabled-bg" />
            <div className="h-4 w-2/3 rounded bg-menu-card-disabled-bg" />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-danger/40 bg-admin-card-bg shadow-[0_8px_24px_rgba(26,26,28,0.08)] p-6 text-center">
            <p className="text-[#B91C1C] font-medium mb-3">{error}</p>
            <button
              onClick={refresh}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-text-on-primary font-sans font-medium text-sm hover:bg-primary-hover transition-all"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <OrderTable
              orders={sortOrdersNewestFirst(orders)}
              onUpdate={updateStatus}
              canEdit
              variant="light"
            />
            {orders.length === 0 && (
              <div className="text-center py-20">
                <p className="text-text-muted-on-page">No orders yet.</p>
              </div>
            )}
          </>
        )}
      </div>
    </AdminGuard>
  )
}