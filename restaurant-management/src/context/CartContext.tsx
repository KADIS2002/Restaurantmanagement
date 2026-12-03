"use client"

import { createContext, useContext, useState, useCallback, ReactNode } from "react"
import { Item } from "@/types"

interface CartItem { item: Item; qty: number }

interface CartContextType {
  items: CartItem[]
  add: (item: Item) => void
  remove: (itemId: number | string) => void
  increment: (itemId: number | string) => void
  decrement: (itemId: number | string) => void
  clear: () => void
  total: () => number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  const add = useCallback((item: Item) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.item.id === item.id)
      if (existing) {
        return prev.map((i) =>
          i.item.id === item.id ? { ...i, qty: i.qty + 1 } : i
        )
      }
      return [...prev, { item, qty: 1 }]
    })
  }, [])

  const remove = useCallback((itemId: number | string) => {
    setItems((prev) => prev.filter((i) => i.item.id !== itemId))
  }, [])

  const increment = useCallback((itemId: number | string) => {
    setItems((prev) =>
      prev.map((i) => (i.item.id === itemId ? { ...i, qty: i.qty + 1 } : i))
    )
  }, [])

  const decrement = useCallback((itemId: number | string) => {
    setItems((prev) =>
      prev
        .map((i) => (i.item.id === itemId ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0)
    )
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const total = useCallback(() => {
    return items.reduce((sum, i) => sum + i.item.price * i.qty, 0)
  }, [items])

  return (
    <CartContext.Provider value={{ items, add, remove, increment, decrement, clear, total }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used within CartProvider")
  return ctx
}

