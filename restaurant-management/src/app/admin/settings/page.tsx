"use client"

import AdminGuard from "@/components/AdminGuard"
import { LOW_STOCK_THRESHOLD } from "@/lib/dashboard"

export default function SettingsPage() {
  return (
    <AdminGuard>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="font-serif font-bold text-3xl text-text">Settings</h1>
          <p className="text-sm text-text-secondary mt-1">Store configuration and preferences</p>
        </div>

        <div className="rounded-2xl bg-card border border-border shadow-[0_2px_10px_rgba(48,35,28,0.05)] p-6 space-y-4">
          <h2 className="font-serif font-bold text-xl text-text">Store</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1.5">Store name</label>
              <div className="px-3 py-2.5 rounded-lg border border-border bg-bg text-text">Soof Cafe</div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1.5">Currency</label>
              <div className="px-3 py-2.5 rounded-lg border border-border bg-bg text-text">INR (₹)</div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1.5">Low stock threshold</label>
              <div className="px-3 py-2.5 rounded-lg border border-border bg-bg text-text">{LOW_STOCK_THRESHOLD} units</div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1.5">Data source</label>
              <div className="px-3 py-2.5 rounded-lg border border-border bg-bg text-text">Google Sheet</div>
            </div>
          </div>
          <p className="text-xs text-text-secondary">
            These values are managed in your Google Sheet / Apps Script backend. This panel is read-only.
          </p>
        </div>
      </div>
    </AdminGuard>
  )
}
