"use client"

import { useCart } from "@/context/CartContext"
import { useToast } from "@/components/ToastProvider"
import Link from "next/link"
import { formatINR } from "@/lib/currency"
import { useRouter } from "next/navigation"
import { Item } from "@/types"

export default function CartPage() {
  const { items, remove, increment, decrement, total, clear } = useCart()
  const toast = useToast()
  const router = useRouter()

  function handleIncrement(item: Item, qty: number) {
    if (qty >= item.stock) {
      toast.warning(`Only ${item.stock} ${item.name} available`, `add-${item.id}`)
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
      <div className="text-center py-24">
        <div className="w-16 h-16 rounded-full bg-primary-tint flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl text-primary">☕</span>
        </div>
        <h2 className="font-serif font-bold text-2xl text-text-on-page mb-2">Your cart is empty</h2>
        <p className="text-text-muted-on-page mb-8">Add some coffee to get started.</p>
        <Link
          href="/user/menu"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-text-on-primary font-sans font-semibold text-sm hover:bg-primary-hover transition-all"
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

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <h2 className="font-serif font-bold text-2xl text-text-on-page">Your Cart</h2>
        <Link
          href="/user/menu"
          className="text-sm font-sans font-medium text-text-muted-on-page hover:text-primary transition-all"
        >
          Continue Shopping →
        </Link>
      </div>

      <div className="border border-border rounded-2xl bg-surface overflow-hidden shadow-lg">
        <table className="w-full text-left border-collapse divide-y divide-border">
          <thead>
            <tr className="bg-surface-raised">
              <th className="px-4 py-3 text-left text-xs font-sans font-semibold text-text-muted uppercase tracking-wider">
                Item
              </th>
              <th className="px-4 py-3 text-right text-xs font-sans font-semibold text-text-muted uppercase tracking-wider">
                Price
              </th>
              <th className="px-4 py-3 text-center text-xs font-sans font-semibold text-text-muted uppercase tracking-wider">
                Qty
              </th>
              <th className="px-4 py-3 text-right text-xs font-sans font-semibold text-text-muted uppercase tracking-wider">
                Total
              </th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map(({ item, qty }) => (
              <tr key={item.id}>
                <td className="px-4 py-4 text-sm text-text font-medium">
                  {item.name}
                </td>
                <td className="px-4 py-4 text-sm text-right text-text font-medium">
                  {formatINR(item.price)}
                </td>
                <td className="px-4 py-4 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      onClick={() => handleDecrement(item, qty)}
                      className="w-8 h-8 rounded-lg border border-border bg-surface-raised text-text font-medium hover:bg-surface/80 transition-all"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-semibold text-text">
                      {qty}
                    </span>
                    <button
                      onClick={() => handleIncrement(item, qty)}
                      disabled={qty >= item.stock}
                      className="w-8 h-8 rounded-lg border border-border bg-surface-raised text-text font-medium hover:bg-surface/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className="px-4 py-4 text-sm text-right text-text font-medium">
                  {formatINR(item.price * qty)}
                </td>
                <td className="px-4 py-4">
                  <button
                    onClick={() => handleRemove(item)}
                    className="text-sm font-sans text-danger hover:underline transition-all"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-border">
              <td className="px-4 py-4 text-right font-serif font-bold text-lg text-text" colSpan={4}>
                Order Total: {formatINR(total())}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex gap-3">
        <button
          onClick={placeOrders}
          disabled={items.some((i) => i.qty > i.item.stock)}
          className="flex-1 px-6 py-3.5 rounded-xl bg-primary text-text-on-primary font-sans font-semibold text-sm hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Place Order
        </button>
      </div>
    </div>
  )
}
