"use client"

import { useEffect, useState } from "react"
import { Order } from "@/types"
import OrderTable from "@/components/OrderTable"
import { formatINR } from "@/lib/currency"

export default function UserOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((data: any) => {
        if (data.error) setError(data.error)
        else setOrders(Array.isArray(data) ? data : [])
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-text-muted-on-page py-20 text-center">Loading orders…</p>
  if (error) return <p className="text-danger py-20 text-center">{error}</p>

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="font-serif font-bold text-2xl text-text-on-page mb-8">My Orders</h2>
      <OrderTable orders={orders} />
      {orders.length === 0 && (
        <div className="text-center py-20">
          <p className="text-text-muted-on-page">No orders yet.</p>
        </div>
      )}
    </div>
  )
}
