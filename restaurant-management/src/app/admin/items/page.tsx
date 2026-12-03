"use client"

import { useEffect, useState } from "react"
import { Item } from "@/types"
import AdminGuard from "@/components/AdminGuard"
import AddItemForm from "@/components/AddItemForm"
import { formatINR } from "@/lib/currency"

export default function AdminItemsPage() {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/items")
      .then((r) => r.json())
      .then((data: any) => {
        if (data.error) setError(data.error)
        else setItems(Array.isArray(data) ? data : [])
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  function refresh() {
    fetch("/api/items")
      .then((r) => r.json())
      .then((data: any) => {
        if (!data.error) setItems(Array.isArray(data) ? data : [])
      })
  }

  return (
    <AdminGuard>
      <div className="max-w-4xl mx-auto space-y-8">
        <h2 className="font-serif font-bold text-2xl text-text-on-page">Menu Items</h2>
        <AddItemForm onAdd={refresh} />
        {error && <p className="text-[#B91C1C]">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div key={item.id} className="border border-border-on-page rounded-2xl bg-admin-card-bg overflow-hidden shadow-[0_8px_24px_rgba(26,26,28,0.08)] hover:border-menu-card-hover-border transition-colors">
              {item.image ? (
                <img src={item.image} alt={item.name} className="w-full h-40 object-cover" />
              ) : (
                <div className="flex h-40 items-center justify-center bg-surface-raised">
                  <span className="text-3xl font-serif font-bold text-primary">
                    {item.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <div className="p-4">
                <h3 className="font-serif font-bold text-lg text-text-on-page">{item.name}</h3>
                <p className="text-sm">
                  <span className="font-bold text-menu-card-price">{formatINR(item.price)}</span>
                  <span className="text-text-muted-on-page"> · {item.stock} in stock</span>
                </p>
              </div>
            </div>
          ))}
          {items.length === 0 && (
            <p className="col-span-full text-center text-text-muted-on-page py-20">No items yet.</p>
          )}
        </div>
      </div>
    </AdminGuard>
  )
}
