"use client"

import { Order } from "@/types"
import OrderTable from "@/components/OrderTable"
import { useCachedList, CACHE_KEYS } from "@/lib/useCachedList"

export default function UserOrdersPage() {
  const { data: orders, loading, error } = useCachedList<Order>(
    "/api/orders",
    CACHE_KEYS.orders
  )

  if (loading) return <p className="text-text-muted-on-page py-20 text-center">Loading orders…</p>
  if (error) return <p className="text-danger py-20 text-center">{error}</p>

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h2 className="font-serif font-bold text-2xl text-text-on-page mb-8">My Orders</h2>
      <OrderTable orders={orders} variant="light" scrollable />
      {orders.length === 0 && (
        <div className="text-center py-20">
          <p className="text-text-muted-on-page">No orders yet.</p>
        </div>
      )}
    </div>
  )
}

