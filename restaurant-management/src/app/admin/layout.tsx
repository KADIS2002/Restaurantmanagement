"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  const linkClass = (href: string) =>
    `relative flex items-center gap-2.5 px-4 py-3 rounded-xl font-sans text-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg ${
      pathname === href
        ? "bg-admin-active-bg text-admin-active-text font-bold"
        : "text-text-on-page font-medium border border-transparent hover:bg-bg hover:text-admin-active-text"
    }`

  return (
    <div className="flex min-h-[calc(100vh-80px)] bg-bg">
      <aside className="hidden md:flex md:w-64 flex-col border-r border-border-on-page bg-admin-card-bg">
        <nav className="p-6 space-y-3">
          <Link href="/admin/dashboard" className={linkClass("/admin/dashboard")}>
            {pathname === "/admin/dashboard" && (
              <span className="absolute left-0 top-0 h-full w-[3px] rounded-l-xl bg-primary" />
            )}
            Dashboard
          </Link>
          <Link href="/admin/items" className={linkClass("/admin/items")}>
            {pathname === "/admin/items" && (
              <span className="absolute left-0 top-0 h-full w-[3px] rounded-l-xl bg-primary" />
            )}
            Menu Items
          </Link>
        </nav>
        <div className="p-6 border-t border-border-on-page mt-auto">
          <button
            onClick={() => {
              localStorage.removeItem("admin_auth")
              window.location.href = "/admin/login"
            }}
            className="w-full px-4 py-2.5 rounded-xl font-sans font-medium text-sm text-[#B91C1C] bg-[rgba(248,113,113,0.12)] hover:bg-[rgba(248,113,113,0.2)] border border-danger/40 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 bg-bg">
        {children}
      </main>
    </div>
  )
}