"use client"

import { useCart } from "@/context/CartContext"
import { useToast } from "@/components/ToastProvider"
import { Item } from "@/types"
import { formatINR } from "@/lib/currency"
import { Minus, Plus } from "lucide-react"

interface ItemCardProps {
  item: Item
  category?: string | null
}

type OptionalMenuDetails = Item & {
  description?: string
  bestSeller?: boolean
  isBestSeller?: boolean
}

const DESCRIPTION_BY_CATEGORY: Record<string, string> = {
  "Hot Ones": "Warm and comforting, made fresh.",
  "Cold Ones": "A refreshing pick-me-up, served chilled.",
  Bitables: "A little something sweet to go with your drink.",
}

export default function ItemCard({ item, category }: ItemCardProps) {
  const { add, decrement, items } = useCart()
  const toast = useToast()
  const details = item as OptionalMenuDetails
  const outOfStock = item.stock <= 0 || ("available" in item && item.available === false)
  const inCart = items.find((cartItem) => cartItem.item.id === item.id)
  const qty = inCart?.qty ?? 0
  const atStockLimit = qty >= item.stock
  const description = details.description?.trim() || DESCRIPTION_BY_CATEGORY[category ?? ""]
  const bestSeller = details.bestSeller === true || details.isBestSeller === true

  function handleAdd() {
    if (outOfStock || atStockLimit) {
      toast.warning(`No more ${item.name} can be added right now.`, `add-${item.id}`)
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
    <article className="group flex h-full flex-col rounded-[26px] border border-[#E8DED1] bg-white p-3 shadow-[0_10px_28px_rgba(56,40,32,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(56,40,32,0.13)]">
      <div className="relative mb-3 aspect-[4/3] overflow-hidden rounded-[19px] bg-[#F6F1E8]">
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            draggable={false}
            className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.04] ${outOfStock ? "grayscale opacity-50" : ""}`}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl font-serif font-bold text-[#875638]">
            {item.name.charAt(0).toUpperCase()}
          </div>
        )}
        {bestSeller && !outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white shadow-sm">
            Best Seller
          </span>
        )}
        {outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-[#382820]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
            Out of Stock
          </span>
        )}
      </div>

      <div className="flex-1 flex flex-col px-1 pb-1 pt-1">
        <div className="flex-1">
          {category && <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">{category}</p>}
          <div className="flex items-start justify-between gap-2">
            <h3 className="min-w-0 font-serif text-lg font-bold leading-tight text-[#30251F] sm:text-xl">{item.name}</h3>
            <span className="shrink-0 pt-0.5 text-base font-bold text-[#382820]">{formatINR(item.price)}</span>
          </div>
          <p className="mt-2 mb-3 line-clamp-2 min-h-[4em] text-sm leading-5 text-[#817469]">{description}</p>
        </div>

        <div className="mt-auto flex items-end justify-end gap-2">
          {outOfStock ? (
            <button
              type="button"
              disabled
              aria-label={`Out of stock - ${item.name}`}
              className="h-10 w-[90px] cursor-not-allowed rounded-full bg-[#E8DED1] text-sm font-semibold text-[#817469]"
            >
              Out of Stock
            </button>
          ) : qty > 0 ? (
            <div className="flex h-10 items-center gap-2">
              <button
                type="button"
                onClick={handleRemove}
                aria-label={`Remove one ${item.name}`}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E8DED1] text-[#382820] transition hover:border-primary-hover hover:text-primary-hover"
              >
                <Minus size={15} />
              </button>
              <span className="min-w-6 text-center text-sm font-semibold text-[#30251F]">{qty}</span>
              <button
                type="button"
                onClick={handleAdd}
                aria-label={`Add one ${item.name}`}
                className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
              >
                <Plus size={15} /> Add
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              aria-label={`Add ${item.name} to cart`}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-primary-hover whitespace-nowrap"
            >
              <Plus size={15} /> Add
            </button>
          )}
        </div>
      </div>
    </article>
  )
}


