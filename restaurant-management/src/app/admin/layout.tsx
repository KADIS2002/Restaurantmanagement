"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, ClipboardList, Coffee, ExternalLink, LogOut } from "lucide-react"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  const linkClass = (href: string) =>
    `relative flex items-center gap-2.5 px-4 py-3 rounded-xl font-sans text-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg ${
      pathname === href
        ? "bg-admin-active-bg text-admin-active-text font-bold"
        : "text-text-on-page font-medium border border-transparent hover:bg-bg hover:text-admin-active-text"
    }`

  const links = [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/orders", label: "Orders", icon: ClipboardList },
    { href: "/admin/items", label: "Items", icon: Coffee },
  ]

  return (
    <div className="flex min-h-[calc(100vh-80px)] bg-bg">
      <aside className="hidden md:flex md:w-64 flex-col border-r border-border-on-page bg-admin-card-bg">
        <div className="p-6 flex items-center gap-3 border-b border-border-on-page">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-text-on-primary font-serif font-bold text-xl tracking-tight">
            CS
          </div>
          <div className="min-w-0">
            <div className="font-serif font-bold tracking-tighter text-text-on-page leading-none truncate">
              COFFEE SHOP
            </div>
            <div className="text-xs text-text-muted-on-page mt-1">Staff console</div>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          {links.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={linkClass(href)}>
              {pathname === href && (
                <span className="absolute left-0 top-0 h-full w-[3px] rounded-l-xl bg-primary" />
              )}
              <Icon size={16} strokeWidth={2} className="shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto p-4 border-t border-border-on-page space-y-2">
          <Link
            href="/"
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-sans font-medium text-sm text-text-on-page hover:bg-bg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            <ExternalLink size={16} strokeWidth={2} className="shrink-0" />
            View site
          </Link>
          <button
            onClick={() => {
              localStorage.removeItem("admin_auth")
              window.location.href = "/admin/login"
            }}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-sans font-medium text-sm text-[#B91C1C] bg-[rgba(248,113,113,0.12)] hover:bg-[rgba(248,113,113,0.2)] border border-danger/40 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            <LogOut size={16} strokeWidth={2} className="shrink-0" />
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 bg-bg">
        {children}
      </main>
    </div>
  )
}