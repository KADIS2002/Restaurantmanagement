"use client"

import { useCart } from "@/context/CartContext"
import { useToast } from "@/components/ToastProvider"
import Link from "next/link"
import { formatINR } from "@/lib/currency"
import { useRouter } from "next/navigation"
import { Item } from "@/types"
import { Minus, Plus } from "lucide-react"
import { useScrollToMenu } from "@/hooks/use-scroll-to-menu"

export default function CartPage() {
  const { items, remove, increment, decrement, total, clear } = useCart()
  const toast = useToast()
  const router = useRouter()
  const { goToMenu } = useScrollToMenu()

  function handleIncrement(item: Item, qty: number) {
    if (qty >= item.stock || ("available" in item && item.available === false)) {
      toast.warning(`No more ${item.name} can be added right now.`, `add-${item.id}`)
      return
    }
    increment(item.id)
    toast.success(`${item.name} added to cart`, `add-${item.id}`)
  }

  function handleDecrement(item: Item, qty: number) {
    decrement(item.id)
    if (qty - 1 <= 0) {
      toast.removed(`${item.name} removed from cart`, `remove-${item.id}`)
    } else {
      toast.minus(`Removed one ${item.name}`, `remove-${item.id}`)
    }
  }

  function handleRemove(item: Item) {
    remove(item.id)
    toast.removed(`${item.name} removed from cart`, `remove-${item.id}`)
  }

  if (items.length === 0) {
    return (
      <div className="px-4 py-24 text-center">
        <div className="w-16 h-16 bg-primary-tint flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl text-primary">☕</span>
        </div>
        <h2 className="font-serif font-bold text-3xl text-espresso mb-2">Your cart is empty</h2>
        <p className="text-text-muted-on-page mb-8">Add some coffee to get started.</p>
        <Link
          href="/"
          onClick={(event) => {
            event.preventDefault()
            goToMenu()
          }}
          className="inline-flex items-center gap-2 h-12 px-6 bg-primary text-text-on-primary font-semibold text-sm hover:bg-primary-hover transition-all"
        >
          Browse Menu
        </Link>
      </div>
    )
  }

  async function placeOrders() {
    const orderIds: string[] = []
    for (const { item, qty } of items) {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id, qty }),
      })
      const data = await res.json()
      if (data.ok && data.id) {
        orderIds.push(String(data.id))
      }
    }
    clear()
    if (orderIds.length > 0) {
      sessionStorage.setItem("pendingOrderIds", orderIds.join(","))
      router.push("/user/order/confirmation")
    } else {
      router.push("/user/menu")
    }
  }

  const overStock = items.some((i) => i.qty > i.item.stock || ("available" in i.item && i.item.available === false))
  const itemCount = items.reduce((sum, i) => sum + i.qty, 0)

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-12">
      <div className="flex justify-between items-end mb-8">
        <h2 className="font-serif font-bold text-3xl text-espresso">Your Cart</h2>
        <Link
          href="/"
          onClick={(event) => {
            event.preventDefault()
            goToMenu()
          }}
          className="text-sm font-medium text-text-muted-on-page hover:text-primary transition-all"
        >
          Continue Shopping →
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        {/* Line items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map(({ item, qty }) => (
            <div
              key={item.id}
              className="flex items-center gap-4 bg-menu-card-bg border border-menu-card-border p-3"
            >
              <div className="h-16 w-16 shrink-0 bg-espresso overflow-hidden flex items-center justify-center">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="font-serif font-bold text-caramel text-xl">
                    {item.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-serif font-bold text-lg text-espresso truncate">{item.name}</p>
                <p className="text-sm text-text-muted-on-page">{formatINR(item.price)}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleDecrement(item, qty)}
                  aria-label={`Remove one ${item.name}`}
                  className="h-9 w-9 flex items-center justify-center border border-espresso text-espresso hover:bg-espresso hover:text-white transition-all"
                >
                  <Minus size={14} strokeWidth={2} />
                </button>
                <span className="w-8 text-center font-semibold text-espresso">{qty}</span>
                <button
                  onClick={() => handleIncrement(item, qty)}
                  disabled={qty >= item.stock || ("available" in item && item.available === false)}
                  aria-label={`Add one ${item.name}`}
                  className="h-9 w-9 flex items-center justify-center border border-espresso text-espresso hover:bg-espresso hover:text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Plus size={14} strokeWidth={2} />
                </button>
              </div>
              <div className="w-20 text-right font-serif font-bold text-espresso">
                {formatINR(item.price * qty)}
              </div>
              <button
                onClick={() => handleRemove(item)}
                className="text-sm font-medium text-danger hover:underline transition-all"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:sticky lg:top-24 bg-espresso text-white border border-white/70 p-6 shadow-[0_8px_24px_rgba(59,36,24,0.15)]">
          <h3 className="font-serif font-bold text-2xl mb-4">Order Summary</h3>
          <div className="flex justify-between text-sm text-white/70 mb-2">
            <span>Items</span>
            <span>{itemCount}</span>
          </div>
          <div className="flex justify-between items-center border-t border-white/20 pt-4 mt-4">
            <span className="font-serif font-bold text-lg">Order Total</span>
            <span className="font-serif font-bold text-2xl text-caramel">{formatINR(total())}</span>
          </div>
          <button
            onClick={placeOrders}
            disabled={overStock}
            className="w-full h-12 mt-6 bg-primary text-text-on-primary font-semibold text-sm hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Place Order →
          </button>
          {overStock && (
            <p className="text-danger text-xs mt-3">
              Some cart quantities exceed current limits.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

