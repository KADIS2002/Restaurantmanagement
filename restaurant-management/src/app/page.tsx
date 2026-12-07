"use client"

import { useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import ItemCard from "@/components/ItemCard"
import { Item } from "@/types"
import Hero from "@/components/landing/Hero"
import { useCachedList, CACHE_KEYS } from "@/lib/useCachedList"
import { useCart } from "@/context/CartContext"
import { useMenuSearch } from "@/context/MenuSearchContext"
import { formatINR } from "@/lib/currency"
import { resolveCategory, categoryMatches } from "@/lib/category"
import { ShoppingBag } from "lucide-react"

const CATEGORIES = ["All", "Hot Ones", "Cold Ones", "Bitables"] as const
type Category = (typeof CATEGORIES)[number]

type MenuItemDetails = Item & {
  category?: string
  type?: string
  productType?: string
  Category?: string
  Type?: string
  description?: string
  tags?: string[]
  bestSeller?: boolean
  isBestSeller?: boolean
}

function getCategory(item: Item): Exclude<Category, "All"> | null {
  return resolveCategory(item)
}

function CardSkeleton() {
  return (
    <div className="w-[82%] shrink-0 snap-start rounded-3xl border border-[#E8DED1] bg-white p-3 shadow-sm sm:w-[46%] md:w-[36%] lg:w-[31%] xl:w-[25%]">
      <div className="aspect-[4/3] rounded-2xl costa-skeleton" />
      <div className="space-y-3 px-1 pb-1 pt-4">
        <div className="h-5 w-2/3 rounded costa-skeleton" />
        <div className="h-4 w-full rounded costa-skeleton" />
        <div className="h-10 w-24 rounded-full costa-skeleton" />
      </div>
    </div>
  )
}

export default function Home() {
  const { data: items, loading, error, refresh: fetchMenu } = useCachedList<Item>(
    "/api/items",
    CACHE_KEYS.items
  )
  const { items: cartItems, total } = useCart()
  const { search } = useMenuSearch()
  const itemCount = cartItems.reduce((sum, i) => sum + i.qty, 0)
  const [activeCategory, setActiveCategory] = useState<Category>("All")
  const [scrollToMenu, setScrollToMenu] = useState(false)
  const visibleItems = useMemo(
    () => items.filter((item) => {
      const matchesCategory = categoryMatches(getCategory(item), activeCategory)
      const matchesSearch = item.name.toLowerCase().includes(search.trim().toLowerCase())
      return matchesCategory && matchesSearch
    }),
    [activeCategory, items, search]
  )

  // On initial load: clear any hash, disable scroll restoration, scroll to top
  useEffect(() => {
    // Clear hash from URL if present (e.g. from old bookmarks)
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search)
    }

    // Disable browser scroll restoration so we control scroll position
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual"
    }

    // Scroll to top on initial load/refresh
    window.scrollTo(0, 0)
  }, [])

  // After navigation with state { scrollTo: "menu" }, scroll to menu section once
  useEffect(() => {
    if (scrollToMenu) {
      const el = document.getElementById("menu")
      if (el) {
        const timer = setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth", block: "start" })
        }, 100)
        return () => clearTimeout(timer)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollToMenu])

  // Read sessionStorage flag on mount to detect cross-route navigation (e.g. from cart)
  useEffect(() => {
    if (sessionStorage.getItem("scrollToMenu") === "true") {
      sessionStorage.removeItem("scrollToMenu")
      setScrollToMenu(true)
    }
  }, [])

  return (
    <div className="space-y-0">
      {/* Hero */}
      <Hero />

      {/* Customer menu */}
      <section
        id="menu"
        className="scroll-mt-20 bg-[#F6F1E8] px-4 pt-8 md:pt-12 pb-28 md:pb-16"
      >
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary">Made with care</p>
                <h2 className="font-serif text-3xl font-bold tracking-tight text-[#382820] sm:text-4xl">Explore Our Menu</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-[#817469] sm:text-base">
                  Find your new favourite, from comforting coffee to a little something sweet.
                </p>
              </div>

            </div>

            <div role="tablist" aria-label="Menu categories" className="mb-8 flex snap-x gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-controls="menu-products"
                  aria-selected={activeCategory === category}
                  onClick={() => setActiveCategory(category)}
                  className={`relative shrink-0 overflow-hidden rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors duration-200 ${activeCategory === category ? "border-primary text-white" : "border-[#E8DED1] bg-[#F6F1E8] text-[#382820] hover:border-primary-hover hover:text-primary-hover"}`}
                >
                  {activeCategory === category && (
                    <motion.span
                      layoutId="active-menu-category"
                      className="absolute inset-0 rounded-full bg-primary"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              ))}
            </div>

            {loading ? (
              <div className="flex gap-5 overflow-hidden">
                {Array.from({ length: 4 }).map((_, index) => <CardSkeleton key={index} />)}
              </div>
            ) : error ? (
              <div className="rounded-3xl border border-[#E8DED1] bg-white px-6 py-12 text-center">
                <p className="mb-4 font-medium text-[#817469]">{error}</p>
                <button
                  onClick={fetchMenu}
                  className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
                >
                  Try again
                </button>
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="rounded-3xl border border-[#E8DED1] bg-white px-6 py-14 text-center">
                <p className="font-serif text-2xl font-bold text-[#382820]">No items in this category yet</p>
                <p className="mt-2 text-sm text-[#817469]">Choose another category to keep exploring.</p>
              </div>
            ) : (
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="relative"
              >
                <div
                  id="menu-products"
                  role="tabpanel"
                  aria-label={`${activeCategory} menu items`}
                  className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-5"
                >
                  {visibleItems.map((item) => (
                    <ItemCard key={item.id} item={item} category={getCategory(item)} />
                  ))}
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Floating mobile cart bar */}
      {itemCount > 0 && (
        <Link
          href="/user/cart"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-between gap-3 h-16 px-4 bg-[#382820] text-white border-t border-white/70"
        >
          <span className="flex items-center gap-2 font-semibold">
            <ShoppingBag size={18} strokeWidth={2} />
            {itemCount} item{itemCount > 1 ? "s" : ""}
          </span>
          <span className="font-serif font-bold text-lg">{formatINR(total())}</span>
        </Link>
      )}

      {/* Footer */}
      <footer id="footer" className="bg-espresso text-white/70 mt-8 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div>
            <h4 className="font-serif font-bold text-white text-lg mb-3">Contact Us</h4>
            <p className="text-sm leading-relaxed">
              123 Brew Street, Your City
              <br />
              +91 98765 43210
              <br />
              hello@soofcafe.example
            </p>
          </div>
          <div>
            <h4 className="font-serif font-bold text-white text-lg mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-caramel transition-colors">Menu</Link></li>
              <li><Link href="/user/cart" className="hover:text-caramel transition-colors">Cart</Link></li>
              <li><Link href="/user/orders" className="hover:text-caramel transition-colors">My Orders</Link></li>
              <li><Link href="/admin/login" className="hover:text-caramel transition-colors">Admin</Link></li>
            </ul>
          </div>
          <div className="flex flex-col items-center gap-3 justify-self-center lg:mr-10 lg:justify-self-end">
            <span className="font-serif text-lg font-bold tracking-[0.05em] text-center text-white">SOOF CAFÉ</span>
            <img
              src="/images/soof-emblem-beige.png"
              alt=""
              className="order-first h-[100px] w-auto object-contain"
            />
          </div>
        </div>
        <div className="border-t border-white/10 py-6 text-center text-xs">
          © SOOF CAFÉ.
        </div>
      </footer>
    </div>
  )
}
