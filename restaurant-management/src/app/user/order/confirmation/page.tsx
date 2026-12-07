"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { CheckCircle, Clock, X, ShoppingBag } from "lucide-react"
import { formatINR } from "@/lib/currency"
import { useScrollToMenu } from "@/hooks/use-scroll-to-menu"

export default function OrderConfirmationPage() {
  const router = useRouter()
  const { goToMenu } = useScrollToMenu()
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const pendingOrderIdsStr = sessionStorage.getItem("pendingOrderIds")
  const orderIds = pendingOrderIdsStr ? pendingOrderIdsStr.split(",").map(String) : []

  useEffect(() => {
    if (orderIds.length === 0) {
      sessionStorage.removeItem("pendingOrderIds")
      router.push("/user/menu")
      return
    }

    const fetchOrders = async () => {
      try {
        const res = await fetch("/api/orders")
        const data = await res.json()
        if (data.error) {
          setError(data.error)
          return
        }
        const allOrders = Array.isArray(data) ? data : []
        const myOrders = allOrders.filter((o: any) => orderIds.includes(String(o.id)))
        setOrders(myOrders)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()

    // Poll every 10 seconds
    const interval = setInterval(fetchOrders, 10000)
    return () => {
      clearInterval(interval)
    }
  }, [orderIds, router])

  if (orderIds.length === 0) return null
  if (loading) return <p className="text-text-muted-on-page py-20 text-center">Placing order…</p>
  if (error) return <p className="text-danger py-20 text-center">{error}</p>
  if (orders.length === 0) return <p className="text-text-muted-on-page py-20 text-center">Order not found.</p>

  const allIds = orders.map((o) => `#${o.id}`).join(", ")
  const total = orders.reduce((sum, o) => sum + Number(o.total || 0), 0)

  // Determine overall status
  const anyPending = orders.some((o) => !o.orderStatus)
  const allApproved = orders.every((o) => o.orderStatus)
  const allPaid = orders.every((o) => o.paymentStatus)

  return (
    <div className="max-w-[720px] mx-auto px-4 py-12">
      {/* Confirmation card */}
      <div className="bg-cream border border-border shadow-xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-border">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center bg-beige">
                <CheckCircle size={20} strokeWidth={2.5} className="text-primary" />
              </div>
              <div>
                <h2 className="font-serif font-bold text-xl text-primary">Order placed</h2>
                <p className="text-text-muted text-sm">
                  {allIds} · show this at the counter.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px w-full bg-border mx-6" />

        {/* Order rows */}
        <div className="px-6 py-4">
          {orders.map((o) => (
            <div key={o.id} className="flex items-start justify-between gap-4 text-sm py-1.5">
              <span className="font-medium text-text">#{o.id}</span>
              <span className="flex-1 min-w-0 text-text">{o.itemName} × {o.qty}</span>
              <span className="text-right font-medium text-text whitespace-nowrap">
                {formatINR(Number(o.total || 0))}
              </span>
            </div>
          ))}

          {/* Divider */}
          <div className="h-px w-full bg-border my-3" />

          {/* Total row */}
          <div className="flex items-start justify-between gap-4 text-sm py-1.5">
            <span className="font-medium text-text-muted">Total</span>
            <span className="flex-1 min-w-0" />
            <div className="text-right">
              <div className="font-semibold text-lg text-text">{formatINR(total)}</div>
              <div className="text-[11px] text-text-muted">
                {anyPending ? "checking…" : allApproved && allPaid ? "Approved & Paid" : "Status loading"}
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px w-full bg-border mx-6" />

        {/* Status banner */}
        <div className="px-6 py-4">
          {anyPending ? (
            <div className="flex items-center gap-3 bg-[#F6E7CF] border border-[#E5D6C3] p-3">
              <Clock size={18} strokeWidth={2} className="text-primary" />
              <div className="flex-1">
                <p className="text-sm text-primary font-medium">Waiting for the counter to approve…</p>
              </div>
            </div>
          ) : allApproved && allPaid ? (
            <div className="flex items-center gap-3 bg-[#E8F3EA] border border-[#C9DFCE] p-3">
              <CheckCircle size={18} strokeWidth={2.5} className="text-primary" />
              <p className="text-sm text-primary font-medium">
                Approved. Your order is being prepared.
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-3 bg-[#F8E9E6] border border-[#E7C8C1] p-3">
              <X size={18} strokeWidth={2} className="text-primary" />
              <p className="text-sm text-primary font-medium">Order was declined.</p>
            </div>
          )}
        </div>

        {/* Caption */}
        <div className="px-6 py-3 text-center">
          <p className="text-[11px] text-text-muted">Auto-checking every 10 seconds</p>
        </div>

        {/* Button row */}
        <div className="px-6 py-5">
          <div className="flex flex-col sm:flex-row gap-3 justify-end">
            <Link
              href="/user/orders"
              className="px-4 py-2 border border-primary text-primary text-sm font-medium transition-all hover:bg-beige focus:outline-none focus:ring-2 focus-ring-primary"
            >
              Track orders →
            </Link>
            <Link
              href="/"
              onClick={(event) => {
                event.preventDefault()
                goToMenu()
              }}
              className="px-4 py-2 bg-primary text-text-on-primary text-sm font-medium transition-all hover:bg-primary-hover focus:outline-none focus:ring-2 focus-ring-primary"
            >
              <ShoppingBag size={16} strokeWidth={2} className="mr-1.5" />
              Order more
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}


