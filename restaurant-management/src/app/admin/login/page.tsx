"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Lock } from "lucide-react"

export default function AdminLogin() {
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const router = useRouter()

  const ADMIN_PASSWORD = "Admin@123"

  function handleLogin() {
    if (password === ADMIN_PASSWORD) {
      localStorage.setItem("admin_auth", "true")
      router.push("/admin/dashboard")
    } else {
      setError("Invalid password")
    }
  }

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] bg-bg">
      <div className="w-full max-w-md bg-admin-card-bg p-8 rounded-2xl border border-border-on-page shadow-[0_8px_24px_rgba(26,26,28,0.08)]">
        <div className="flex items-center gap-2 mb-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-text-on-primary font-serif font-bold text-lg">
            CS
          </div>
          <h2 className="font-serif font-bold text-xl text-text-on-page">Admin Login</h2>
        </div>
        <p className="text-text-muted-on-page mb-8">Enter admin password</p>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-sans font-medium text-text-on-page mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock size={18} strokeWidth={2} className="absolute left-3 top-3 text-text-muted-on-page" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-4 py-3 rounded-xl border border-border-on-page bg-admin-card-bg text-text-on-page placeholder:text-admin-placeholder focus:outline-none focus:ring-2 focus-ring-primary transition-all"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm font-sans text-danger">{error}</p>
          )}

          <button
            onClick={handleLogin}
            className="w-full px-4 py-3 rounded-xl bg-primary text-text-on-primary font-sans font-semibold text-sm hover:bg-primary-hover transition-all disabled:opacity-100 disabled:cursor-not-allowed disabled:bg-menu-card-disabled-bg disabled:text-menu-card-disabled-text focus:outline-none focus:ring-2 focus-ring-primary"
            disabled={!password}
          >
            Login
          </button>
        </div>

        <p className="mt-8 text-xs font-sans text-text-muted-on-page text-center">
          Password: Admin@123
        </p>
      </div>
    </div>
  )
}
