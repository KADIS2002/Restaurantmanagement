"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { X } from "lucide-react"
import { Order } from "@/types"
import OrderTable from "@/components/OrderTable"
import StatusBadge from "@/components/StatusBadge"
import AdminGuard from "@/components/AdminGuard"
import { useCachedList, CACHE_KEYS } from "@/lib/useCachedList"
import { sortOrdersNewestFirst } from "@/lib/dashboard"
import { formatINR } from "@/lib/currency"
import { useToast } from "@/components/ToastProvider"

type Field = "orderStatus" | "paymentStatus"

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
  const [selected, setSelected] = useState<Order | null>(null)
  const [confirm, setConfirm] = useState<{ order: Order; field: Field; value: boolean } | null>(null)

  async function updateStatus(orderId: number | string, field: Field, value: boolean) {
    const id = String(orderId)
    const current = orders.find((o) => String(o.id) === id)
    const previous = current?.[field] ?? !value
    const next = {
      orderStatus: field === "orderStatus" ? value : current?.orderStatus ?? false,
      paymentStatus: field === "paymentStatus" ? value : current?.paymentStatus ?? false,
    }
    beginMutation()
    setPending(orderId, next)
    setOrders((prev) => prev.map((o) => (String(o.id) === id ? { ...o, ...next } : o)))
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
        setOrders((prev) => prev.map((o) => (String(o.id) === id ? { ...o, ...saved } : o)))
        setPending(orderId, saved)
      }
      setSelected((s) => (s && String(s.id) === id ? { ...s, ...next } : s))
    } catch (e) {
      setOrders((prev) => prev.map((o) => (String(o.id) === id ? { ...o, [field]: previous } : o)))
      clearPending(orderId)
      toast.warning(e instanceof Error ? e.message : "Update failed")
    } finally {
      endMutation()
    }
  }

  function requestUpdate(orderId: number | string, field: Field, value: boolean) {
    const order = orders.find((o) => String(o.id) === String(orderId))
    if (order) setConfirm({ order, field, value })
  }

  const confirmLabel = confirm
    ? confirm.field === "orderStatus"
      ? confirm.value
        ? "Approve"
        : "Unapprove"
      : confirm.value
      ? "Mark Paid"
      : "Mark Unpaid"
    : ""

  return (
    <AdminGuard>
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="font-serif font-bold text-3xl text-text">Orders</h1>
            <p className="text-sm text-text-secondary mt-1">Manage and track every order</p>
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
            <div className="h-4 w-full costa-skeleton rounded" />
            <div className="h-4 w-full costa-skeleton rounded" />
            <div className="h-4 w-2/3 costa-skeleton rounded" />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-danger/40 bg-card p-6 text-center">
            <p className="text-danger font-medium mb-3">{error}</p>
            <button onClick={refresh} className="h-10 px-5 rounded-lg bg-primary text-text-on-primary font-medium text-sm hover:bg-primary-hover transition-all">
              Retry
            </button>
          </div>
        ) : (
          <>
            <OrderTable
              orders={sortOrdersNewestFirst(orders)}
              onUpdate={requestUpdate}
              onRowClick={setSelected}
              canEdit
              variant="light"
            />
            {orders.length === 0 && (
              <div className="text-center py-20">
                <p className="text-text-secondary">No orders yet.</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Slide-over details */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 z-40 bg-black/40"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-card border-l border-border shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between p-5 border-b border-border">
                <h2 className="font-serif font-bold text-xl text-text">Order #{selected.id}</h2>
                <button onClick={() => setSelected(null)} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-primary-tint">
                  <X size={18} strokeWidth={2} />
                </button>
              </div>
              <div className="p-5 space-y-4 overflow-y-auto">
                <div>
                  <p className="text-xs uppercase tracking-wider text-text-secondary mb-1">Item</p>
                  <p className="font-medium text-text">{selected.itemName} × {selected.qty}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-text-secondary mb-1">Total</p>
                  <p className="font-serif font-bold text-2xl text-text">{formatINR(selected.total)}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-text-secondary mb-2">Status</p>
                  <StatusBadge approved={selected.orderStatus} paid={selected.paymentStatus} variant="light" />
                </div>
              </div>
              <div className="p-5 border-t border-border mt-auto flex gap-3">
                <button
                  onClick={() => requestUpdate(selected.id, "orderStatus", !selected.orderStatus)}
                  className="flex-1 h-11 rounded-lg border border-primary text-primary font-semibold text-sm hover:bg-primary hover:text-text-on-primary transition-all"
                >
                  {selected.orderStatus ? "Unapprove" : "Approve"}
                </button>
                <button
                  onClick={() => requestUpdate(selected.id, "paymentStatus", !selected.paymentStatus)}
                  className="flex-1 h-11 rounded-lg bg-primary text-text-on-primary font-semibold text-sm hover:bg-primary-hover transition-all"
                >
                  {selected.paymentStatus ? "Mark Unpaid" : "Mark Paid"}
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Confirmation modal */}
      <AnimatePresence>
        {confirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50"
            onClick={() => setConfirm(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-card border border-border shadow-2xl p-6"
            >
              <h3 className="font-serif font-bold text-xl text-text mb-2">{confirmLabel} order #{confirm.order.id}?</h3>
              <p className="text-sm text-text-secondary mb-6">This will update the order status immediately.</p>
              <div className="flex gap-3 justify-end">
                <button onClick={() => setConfirm(null)} className="h-10 px-4 rounded-lg border border-border text-text font-medium text-sm hover:bg-primary-tint transition-all">
                  Cancel
                </button>
                <button
                  onClick={() => {
                    updateStatus(confirm.order.id, confirm.field, confirm.value)
                    setConfirm(null)
                  }}
                  className="h-10 px-4 rounded-lg bg-primary text-text-on-primary font-semibold text-sm hover:bg-primary-hover transition-all"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminGuard>
  )
}
