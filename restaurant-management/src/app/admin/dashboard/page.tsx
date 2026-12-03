"use client"

import { useEffect, useState } from "react"
import { Order } from "@/types"
import OrderTable from "@/components/OrderTable"
import AdminGuard from "@/components/AdminGuard"

export default function AdminDashboard() {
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

  async function updateStatus(orderId: number | string, field: "orderStatus" | "paymentStatus", value: boolean) {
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
        prev.map((o) =>
          o.id === orderId ? { ...o, [field]: value } : o
        )
      )
    }
  }

  if (loading) return <p className="text-text-muted-on-page py-20 text-center">Loading…</p>
  if (error) return <p className="text-danger py-20 text-center">{error}</p>

  return (
    <AdminGuard>
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h2 className="font-serif font-bold text-2xl text-text-on-page">Order Dashboard</h2>
            <p className="text-text-muted-on-page mt-1">
              Approving an order deducts stock. Un-approving restores it (handled by your script).
            </p>
          </div>
        </div>
        <OrderTable orders={orders} onUpdate={updateStatus} canEdit variant="light" />
        {orders.length === 0 && (
          <div className="text-center py-20">
            <p className="text-text-muted-on-page">No orders yet.</p>
          </div>
        )}
      </div>
    </AdminGuard>
  )
}
