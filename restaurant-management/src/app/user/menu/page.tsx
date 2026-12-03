"use client"

import { useEffect, useState, useCallback } from "react"
import ItemCard from "@/components/ItemCard"
import { Item } from "@/types"
import SearchFilterToolbar from "@/components/SearchFilterToolbar"

export default function MenuPage() {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const fetchMenu = useCallback(() => {
    setLoading(true)
    fetch("/api/items")
      .then((r) => r.json())
      .then((data: any) => {
        if (data.error) setError(data.error)
        else setItems(Array.isArray(data) ? data : [])
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    fetchMenu()
  }, [fetchMenu])

  if (loading) return <p className="text-text-muted-on-page py-20 text-center">Loading menu…</p>
  if (error) return <p className="text-danger py-20 text-center">{error}</p>

  return (
    <div className="space-y-0">
      {/* Hero */}
      <div className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-primary-tint text-[#C2410C] text-xs font-sans font-semibold uppercase tracking-wider mb-6">
            <span className="w-2.5 h-2.5 rounded-full bg-primary" />
            Freshly brewed
          </div>
          <h1 className="font-serif font-black text-4xl md:text-5xl lg:text-6xl text-text-on-page leading-tight mb-4">
            Hot coffee, cold evenings.
          </h1>
          <p className="text-text-muted-on-page text-lg max-w-2xl leading-relaxed mb-10">
            Tap what you want, add it to your cart, and place your order. We'll
            have it ready for you.
          </p>
          <div className="h-px w-full bg-border-on-page" />
        </div>
      </div>

      {/* Toolbar */}
      <SearchFilterToolbar items={items} onRefresh={fetchMenu} />

      {/* Menu grid */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
          {items.length === 0 && (
            <p className="col-span-full text-center text-text-muted-on-page py-20">
              No items available.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
