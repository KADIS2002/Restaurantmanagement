"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useCart } from "@/context/CartContext"
import { formatINR } from "@/lib/currency"
import { Lock, ShoppingBag } from "lucide-react"

export default function Navbar() {
  const pathname = usePathname()
  const isMenu = pathname === "/user/menu"
  const { items, total } = useCart()
  const itemCount = items.reduce((sum, i) => sum + i.qty, 0)

  return (
    <nav className="sticky top-0 z-50 bg-surface border-b border-border">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-20">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-text-on-primary font-serif font-bold text-xl tracking-tight">
            CS
          </div>
          <span className="font-serif font-bold text-xl tracking-tighter text-text">
            COFFEE SHOP
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/user/menu"
            className={`px-5 py-2 rounded-full font-medium text-sm transition-all ${
              isMenu
                ? "bg-surface-raised text-primary border border-primary shadow-md"
                : "text-text border border-border hover:bg-primary-tint hover:text-primary"
            } focus:outline-none focus:ring-2 focus-ring-primary focus-ring-offset-2 focus-ring-offset-bg`}
          >
            Menu
          </Link>

          <Link
            href="/admin/login"
            className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium text-text transition-all hover:text-primary focus:outline-none focus:ring-2 focus-ring-primary focus-ring-offset-2 focus-ring-offset-bg"
          >
            <Lock size={16} strokeWidth={2} />
            Admin
          </Link>

          <Link
            href="/user/cart"
            className="relative flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-text-on-primary transition-all hover:bg-primary-hover focus:outline-none focus:ring-2 focus-ring-primary focus-ring-offset-2 focus-ring-offset-bg"
          >
            <ShoppingBag size={18} strokeWidth={2} />
            <span className="text-sm font-semibold">{itemCount} | {formatINR(total())}</span>
          </Link>
        </div>
      </div>
    </nav>
  )
}
