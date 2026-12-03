"use client"

import { useCart } from "@/context/CartContext"
import { useToast } from "@/components/ToastProvider"
import { Item } from "@/types"
import { formatINR } from "@/lib/currency"
import { Minus } from "lucide-react"

interface ItemCardProps { item: Item }

export default function ItemCard({ item }: ItemCardProps) {
  const { add, decrement, items } = useCart()
  const toast = useToast()
  const outOfStock = item.stock <= 0
  const inCart = items.find((i) => i.item.id === item.id)
  const qty = inCart?.qty ?? 0
  const atStockLimit = qty >= item.stock

  function handleAdd() {
    if (atStockLimit) {
      toast.warning(`Only ${item.stock} ${item.name} available`, `add-${item.id}`)
      return
    }
    add(item)
    toast.success(`${item.name} added to cart`, `add-${item.id}`)
  }

  function handleRemove() {
    const remaining = qty - 1
    decrement(item.id)
    if (remaining <= 0) {
      toast.removed(`${item.name} removed from cart`, `remove-${item.id}`)
    } else {
      toast.minus(`Removed one ${item.name}`, `remove-${item.id}`)
    }
  }

  return (
    <article className="group relative flex flex-col rounded-2xl bg-menu-card-bg border border-menu-card-border shadow-[0_8px_24px_rgba(26,26,28,0.10)] hover:shadow-[0_12px_28px_rgba(26,26,28,0.16)] hover:-translate-y-0.5 hover:border-menu-card-hover-border transition-all duration-200 overflow-hidden">
      <div className="relative h-48 overflow-hidden">
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
            style={outOfStock ? { filter: "grayscale(100%) opacity(50%)" } : undefined}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-surface-raised">
            <span className="text-4xl font-serif font-bold text-primary">
              {item.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        {outOfStock && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-text font-semibold font-serif uppercase tracking-wide">
              Sold out
            </span>
          </div>
        )}
        <span className="absolute top-3 left-3 px-2 py-1 rounded-full bg-surface/90 backdrop-blur text-[10px] font-bold font-sans text-text uppercase tracking-tighter">
          {item.stock} in stock
        </span>
      </div>
      <div className="p-4 flex flex-col gap-2">
        <div className="flex justify-between items-start">
          <h3 className="font-serif font-bold text-lg text-menu-card-text leading-tight">
            {item.name}
          </h3>
          <span className="font-serif font-bold text-menu-card-price">{formatINR(item.price)}</span>
        </div>
        {outOfStock ? (
          <button
            disabled
            aria-label={`Sold out - ${item.name}`}
            className="w-full py-2.5 rounded-xl font-sans font-semibold text-sm transition-all bg-menu-card-disabled-bg text-menu-card-disabled-text cursor-not-allowed"
          >
            Sold out
          </button>
        ) : qty > 0 ? (
          <div className="flex items-center gap-2 min-w-0 transition-all duration-150">
            <button
              onClick={handleRemove}
              aria-label={`Remove one ${item.name}`}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-menu-card-border bg-transparent text-menu-card-text transition-all hover:bg-white hover:border-menu-card-hover-border"
            >
              <Minus size={16} strokeWidth={2} />
            </button>
            <span className="min-w-[24px] text-center text-menu-card-text font-semibold text-sm">
              {qty}
            </span>
            <button
              onClick={handleAdd}
              aria-label={`Add one ${item.name}`}
              className="flex-1 h-10 rounded-xl bg-primary text-text-on-primary font-sans font-semibold text-sm transition-all hover:bg-primary-hover disabled:bg-menu-card-disabled-bg disabled:text-menu-card-disabled-text"
            >
              Add
            </button>
          </div>
        ) : (
          <button
            onClick={handleAdd}
            aria-label={`Add one ${item.name}`}
            className="w-full py-2.5 rounded-xl bg-primary text-text-on-primary font-sans font-semibold text-sm transition-all hover:bg-primary-hover"
          >
            Add
          </button>
        )}
      </div>
    </article>
  )
}
