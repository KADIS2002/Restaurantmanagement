"use client"

import { useState, useCallback } from "react"
import { Item } from "@/types"
import { Search, RefreshCw } from "lucide-react"

interface SearchFilterToolbarProps {
  items: Item[]
  onRefresh: () => void
}

export default function SearchFilterToolbar({ items, onRefresh }: SearchFilterToolbarProps) {
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<"all" | "available" | "soldout">("all")

  const filtered = useCallback(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase())
      const matchesFilter =
        filter === "all"
          ? true
          : filter === "available"
          ? item.stock > 0
          : item.stock <= 0
      return matchesSearch && matchesFilter
    })
  }, [items, search, filter])

  const counts = {
    all: items.length,
    available: items.filter((i) => i.stock > 0).length,
    soldout: items.filter((i) => i.stock <= 0).length,
  }

  const pillClass = (active: boolean) =>
    `px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
      active
        ? "bg-primary-tint text-[#C2410C] border-primary"
        : "bg-white text-text-on-page border-border-on-page hover:bg-white/80"
    } focus:outline-none focus:ring-2 focus-ring-primary`

  return (
    <div className="border-t border-b border-border-on-page py-4">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
          <div className="flex-1 lg:flex-none lg:w-[280px] relative">
            <Search size={18} strokeWidth={2} className="absolute left-3 top-3 text-text-muted" />
            <input
              type="text"
              placeholder="Search the menu..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface-raised text-text placeholder-text-muted focus:outline-none focus:ring-2 focus-ring-primary transition-all"
            />
          </div>

          <div className="flex flex-wrap gap-2 lg:flex-1 lg:justify-center">
            <button
              onClick={() => setFilter("all")}
              className={pillClass(filter === "all")}
            >
              All <span className="ml-1 opacity-70 text-text-muted-on-page">{counts.all}</span>
            </button>
            <button
              onClick={() => setFilter("available")}
              className={pillClass(filter === "available")}
            >
              Available <span className="ml-1 opacity-70 text-text-muted-on-page">{counts.available}</span>
            </button>
            <button
              onClick={() => setFilter("soldout")}
              className={pillClass(filter === "soldout")}
            >
              Sold out <span className="ml-1 opacity-70 text-text-muted-on-page">{counts.soldout}</span>
            </button>
          </div>

          <button
            onClick={onRefresh}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface-raised text-text-muted transition-all hover:bg-surface/80 focus:outline-none focus:ring-2 focus-ring-primary"
          >
            <RefreshCw size={18} strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  )
}
