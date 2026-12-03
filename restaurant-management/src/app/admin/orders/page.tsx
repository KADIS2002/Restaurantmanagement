"use client"

import { Order } from "@/types"
import OrderTable from "@/components/OrderTable"
import AdminGuard from "@/components/AdminGuard"
import { useCachedList, CACHE_KEYS } from "@/lib/useCachedList"

export default function AdminOrdersPage() {
  const {
    data: orders,
    loading,
    error,
    refresh,
    setData: setOrders,
  } = useCachedList<Order>("/api/orders", CACHE_KEYS.orders)

  async function updateStatus(
    orderId: number | string,
    field: "orderStatus" | "paymentStatus",
    value: boolean
  ) {
    const res = await fetch("/api/update-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, [field]: value }),
    })
    const data = await res.json()
    if (data.error) {
      alert(data.error)
    } else {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, [field]: value } : o))
      )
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
              orders={orders}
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