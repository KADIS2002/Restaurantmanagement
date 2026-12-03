"use client"

import { useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Plus, Search, X } from "lucide-react"
import { Item } from "@/types"
import AdminGuard from "@/components/AdminGuard"
import AddItemForm from "@/components/AddItemForm"
import { useCachedList, CACHE_KEYS } from "@/lib/useCachedList"
import { formatINR } from "@/lib/currency"
import { LOW_STOCK_THRESHOLD } from "@/lib/dashboard"

export default function AdminItemsPage() {
  const { data: items, loading, error, refresh } = useCachedList<Item>(
    "/api/items",
    CACHE_KEYS.items
  )
  const [search, setSearch] = useState("")
  const [showAdd, setShowAdd] = useState(false)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return q ? items.filter((i) => i.name.toLowerCase().includes(q)) : items
  }, [items, search])

  return (
    <AdminGuard>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif font-bold text-3xl text-text">Inventory</h1>
            <p className="text-sm text-text-secondary mt-1">{items.length} products in your menu</p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-text-on-primary font-semibold text-sm hover:bg-primary-hover transition-all"
          >
            <Plus size={16} strokeWidth={2} /> Add Product
          </button>
        </div>

        <div className="relative max-w-sm">
          <Search size={18} strokeWidth={2} className="absolute left-3 top-3 text-text-secondary" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-card text-text placeholder-text-secondary focus:outline-none focus:ring-2 focus-ring-primary transition-all"
          />
        </div>

        {error && <p className="text-danger">{error}</p>}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl bg-card border border-border overflow-hidden">
                <div className="h-40 costa-skeleton" />
                <div className="p-4 space-y-2">
                  <div className="h-5 w-2/3 costa-skeleton rounded" />
                  <div className="h-4 w-1/2 costa-skeleton rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item, i) => {
              const low = Number(item.stock) <= LOW_STOCK_THRESHOLD
              const soldOut = Number(item.stock) <= 0
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: i * 0.05 }}
                  whileHover={{ y: -4 }}
                  className="rounded-2xl bg-card border border-border shadow-[0_2px_10px_rgba(48,35,28,0.05)] overflow-hidden"
                >
                  <div className="h-40 bg-primary-tint overflow-hidden flex items-center justify-center">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                      />
                    ) : (
                      <span className="font-serif font-bold text-4xl text-sage">
                        {item.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="p-4 space-y-2">
                    <h3 className="font-serif font-bold text-lg text-text">{item.name}</h3>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-primary">{formatINR(item.price)}</span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          soldOut
                            ? "bg-[rgba(112,64,48,0.12)] text-danger border-danger/30"
                            : low
                            ? "bg-[rgba(217,185,140,0.2)] text-warning border-warning/30"
                            : "bg-primary-tint text-sage-dark border-border"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            soldOut ? "bg-danger" : low ? "bg-warning" : "bg-sage"
                          }`}
                        />
                        {soldOut ? "Sold out" : `${item.stock} in stock`}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )
            })}
            {filtered.length === 0 && (
              <p className="col-span-full text-center text-text-secondary py-20">
                {items.length === 0 ? "No products yet." : "No products match your search."}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Add product modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50"
            onClick={() => setShowAdd(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl"
            >
              <div className="relative">
                <button
                  onClick={() => setShowAdd(false)}
                  aria-label="Close"
                  className="absolute -top-3 -right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-card border border-border text-text shadow"
                >
                  <X size={16} strokeWidth={2} />
                </button>
                <AddItemForm
                  onAdd={() => {
                    refresh()
                    setShowAdd(false)
                  }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminGuard>
  )
}

