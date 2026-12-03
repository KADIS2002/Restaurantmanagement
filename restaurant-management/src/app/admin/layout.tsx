"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  BarChart3,
  Settings,
  Menu as MenuIcon,
  X,
  LogOut,
  ExternalLink,
} from "lucide-react"

const LINKS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/items", label: "Inventory", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
]

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  onNavigate,
  layoutId = "admin-active-nav",
}: {
  href: string
  label: string
  icon: typeof LayoutDashboard
  active: boolean
  onNavigate?: () => void
  layoutId?: string
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={`relative flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
        active ? "text-white" : "text-white/70 hover:text-white hover:bg-white/5"
      }`}
    >
      {active && (
        <motion.span
          layoutId={layoutId}
          className="absolute inset-0 rounded-lg bg-white/12"
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      )}
      <Icon size={18} strokeWidth={2} className="relative z-10 shrink-0" />
      <span className="relative z-10">{label}</span>
    </Link>
  )
}

function Brand() {
  return (
    <div className="flex items-center gap-3 px-6 h-20 border-b border-white/10">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-beige p-1">
        <img src="/images/soof-emblem-espresso.png" alt="" className="h-full w-full object-contain" />
      </div>
      <div className="min-w-0">
        <div className="font-serif font-bold text-white leading-none truncate">Soof Cafe</div>
        <div className="text-[11px] text-white/50 mt-1">Management</div>
      </div>
    </div>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <div className="flex min-h-[calc(100vh-80px)] bg-bg">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-64 shrink-0 flex-col bg-sage-dark text-white">
        <Brand />
        <nav className="p-3 space-y-1 flex-1">
          {LINKS.map((l) => (
            <NavLink key={l.href} {...l} active={pathname === l.href} />
          ))}
        </nav>
        <div className="p-3 border-t border-white/10 space-y-1">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
          >
            <ExternalLink size={16} strokeWidth={2} /> View site
          </Link>
          <button
            onClick={async () => {
              await fetch("/api/admin/session", { method: "DELETE" }).catch(() => undefined)
              window.location.href = "/admin/login"
            }}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
          >
            <LogOut size={16} strokeWidth={2} /> Sign out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-20 left-0 right-0 z-40 h-14 bg-sage-dark flex items-center justify-between px-4">
        <span className="font-serif font-bold text-white">Soof Cafe</span>
        <button
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-white hover:bg-white/10"
        >
          <MenuIcon size={20} strokeWidth={2} />
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="md:hidden fixed inset-0 z-40 bg-black/40"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="md:hidden fixed top-0 left-0 bottom-0 z-50 w-64 bg-sage-dark text-white flex flex-col"
            >
              <div className="flex items-center justify-between">
                <Brand />
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close navigation"
                  className="mr-2 flex h-10 w-10 items-center justify-center rounded-lg hover:bg-white/10"
                >
                  <X size={20} strokeWidth={2} />
                </button>
              </div>
              <nav className="p-3 space-y-1 flex-1">
                {LINKS.map((l) => (
                  <NavLink
                    key={l.href}
                    {...l}
                    active={pathname === l.href}
                    onNavigate={() => setOpen(false)}
                    layoutId="mobile-active-nav"
                  />
                ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="flex-1 w-full p-4 md:p-8 pt-32 md:pt-8 bg-bg min-w-0">{children}</main>
    </div>
  )
}

