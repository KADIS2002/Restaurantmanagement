"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { Menu as MenuIcon, Search, ShoppingBag, X } from "lucide-react"
import { useCart } from "@/context/CartContext"
import { useMenuSearch } from "@/context/MenuSearchContext"
import { formatINR } from "@/lib/currency"

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { items, total } = useCart()
  const { search, setSearch } = useMenuSearch()
  const itemCount = items.reduce((sum, item) => sum + item.qty, 0)
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const canSearch = !pathname.startsWith("/admin")

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setOpen(false)
    setSearchOpen(false)
    router.push("/user/menu#menu")
  }

  const navLinks = [
    { href: "/user/menu#menu", label: "Menu" },
  ]

  return (
    <nav className="relative z-50 border-b border-[#E9D8C3]/70 bg-[#F7F5F1]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        <Link href="/" aria-label="SOOF CAFÉ home" className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <img src="/images/soof-emblem-espresso.png" alt="" className="h-12 w-12 object-contain sm:h-20 sm:w-20" />
          <span className="font-serif text-[13px] font-bold tracking-[0.07em] text-[#3B2418] sm:text-xl sm:tracking-[0.08em]">SOOF CAFÉ</span>
        </Link>

        {canSearch && (
          <form onSubmit={submitSearch} role="search" className="mx-5 hidden min-w-40 max-w-sm flex-1 md:block">
            <label className="relative block">
              <span className="sr-only">Search the menu</span>
              <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#817469]" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search the menu..."
                className="h-11 w-full rounded-full border border-[#E8DED1] bg-white pl-11 pr-4 text-sm text-[#30251F] outline-none transition placeholder:text-[#817469] focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </label>
          </form>
        )}

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => {
            const active = pathname === link.href.split("#")[0]
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-2 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-[#875638] after:transition-transform after:duration-300 hover:text-[#875638] hover:after:scale-x-100 ${active ? "text-[#3B2418] after:scale-x-100" : "text-[#78665A]"}`}
              >
                {link.label}
              </Link>
            )
          })}
          <Link
            href="/admin/dashboard"
            className="rounded-full border border-[#E9D8C3] px-4 py-2 text-sm font-medium text-[#875638] transition duration-300 hover:border-[#875638] hover:bg-[#E9D8C3]/50"
          >
            Admin
          </Link>
          <Link
            href="/user/cart"
            className="group inline-flex h-11 items-center gap-2 rounded-full bg-[#3B2418] px-5 text-sm font-semibold text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#875638] hover:shadow-md"
          >
            <ShoppingBag size={16} />
            Order Now
            {itemCount > 0 && <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs">{itemCount} · {formatINR(total())}</span>}
          </Link>
        </div>

        <div className="flex items-center gap-1.5 md:hidden sm:gap-2">
          {canSearch && (
            <button
              type="button"
              onClick={() => { setSearchOpen((value) => !value); setOpen(false) }}
              aria-label={searchOpen ? "Close menu search" : "Open menu search"}
              aria-expanded={searchOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#3B2418] transition hover:bg-[#E9D8C3]/60 sm:h-11 sm:w-11"
            >
              {searchOpen ? <X size={19} /> : <Search size={19} />}
            </button>
          )}
          <Link href="/user/cart" aria-label={`Order now${itemCount ? `, ${itemCount} items, ${formatINR(total())}` : ""}`} className="relative flex h-10 items-center gap-1.5 rounded-full bg-[#3B2418] px-2 text-xs font-semibold text-white transition hover:bg-[#875638] sm:h-11 sm:gap-2 sm:px-4 sm:text-sm">
            <ShoppingBag size={16} />
            <span className="hidden sm:inline">Order Now</span>
            {itemCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D9B98C] px-1 text-[10px] font-bold text-[#30231C]">{itemCount}</span>}
          </Link>
          <button
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#3B2418] transition hover:bg-[#E9D8C3]/60 sm:h-11 sm:w-11"
          >
            {open ? <X size={21} /> : <MenuIcon size={21} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {searchOpen && canSearch && (
          <motion.form
            onSubmit={submitSearch}
            role="search"
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute inset-x-0 top-full z-50 overflow-hidden border-b border-[#E9D8C3] bg-[#F7F5F1] px-4 py-3 shadow-lg md:hidden"
          >
            <label className="relative mx-auto block max-w-xl">
              <span className="sr-only">Search the menu</span>
              <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#817469]" />
              <input
                type="search"
                autoFocus
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search the menu..."
                className="h-11 w-full rounded-full border border-[#E8DED1] bg-white pl-11 pr-4 text-sm text-[#30251F] outline-none transition placeholder:text-[#817469] focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </label>
          </motion.form>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <>
            <motion.button
              aria-label="Close navigation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 top-20 z-40 cursor-default bg-[#30231C]/35 md:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: -8, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -8, height: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="absolute inset-x-0 top-full z-50 overflow-hidden border-b border-[#E9D8C3] bg-[#F7F5F1] shadow-xl md:hidden"
            >
              <div className="mx-auto flex max-w-7xl flex-col px-5 py-3">
                {[
                  ...navLinks,
                  { href: "/admin/dashboard", label: "Admin" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`border-b border-[#E9D8C3]/70 py-4 text-base font-medium transition-colors hover:text-[#875638] ${pathname === link.href.split("#")[0] ? "text-[#3B2418]" : "text-[#78665A]"}`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  )
}


