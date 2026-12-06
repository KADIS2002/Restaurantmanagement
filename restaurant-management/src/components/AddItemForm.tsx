"use client"

import { useState } from "react"
import { writeItemCategory } from "@/lib/category"

const CATEGORIES = ["Hot Ones", "Cold Ones", "Bitables"] as const

export default function AddItemForm({ onAdd }: { onAdd: () => void }) {
  const [name, setName] = useState("")
  const [price, setPrice] = useState("")
  const [stock, setStock] = useState("")
  const [image, setImage] = useState("")
  const [category, setCategory] = useState<(typeof CATEGORIES)[number] | "">("")
  const [msg, setMsg] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setMsg("")
    try {
      const res = await fetch("/api/add-item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          price: Number(price),
          stock: Number(stock),
          image,
          category,
        }),
      })
      const data = await res.json()
      if (data.ok) {
        setMsg("Item added!")
        // Persist the selected category so it survives re-fetches and is
        // applied immediately to the new item (via resolveCategory priority (a)).
        if (category) {
          writeItemCategory(data?.id ?? name, name, category)
        }
        setName("")
        setPrice("")
        setStock("")
        setImage("")
        setCategory("")
        onAdd()
      } else {
        setMsg(data.error || "Failed to add item")
      }
    } catch (err: any) {
      setMsg(err.message)
    }
  }

  return (
    <div className="border border-border-on-page rounded-2xl bg-admin-card-bg p-6 shadow-[0_8px_24px_rgba(48,35,28,0.08)] space-y-4">
      <h3 className="font-serif font-bold text-lg text-text-on-page">Add New Item</h3>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
        <div className="md:col-span-2">
          <label className="block text-xs font-sans font-semibold text-text-muted-on-page mb-1.5 uppercase tracking-wider">
            Name
          </label>
          <input
            className="w-full border rounded-xl border-border-on-page bg-admin-card-bg text-text-on-page placeholder:text-admin-placeholder px-3 py-2.5 focus:outline-none focus:ring-2 focus-ring-primary transition-all"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Vanilla Latte"
          />
        </div>
        <div>
          <label className="block text-xs font-sans font-semibold text-text-muted-on-page mb-1.5 uppercase tracking-wider">
            Price
          </label>
          <input
            type="number"
            className="w-full border rounded-xl border-border-on-page bg-admin-card-bg text-text-on-page placeholder:text-admin-placeholder px-3 py-2.5 focus:outline-none focus:ring-2 focus-ring-primary transition-all"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="179"
          />
        </div>
        <div>
          <label className="block text-xs font-sans font-semibold text-text-muted-on-page mb-1.5 uppercase tracking-wider">
            Stock
          </label>
          <input
            type="number"
            className="w-full border rounded-xl border-border-on-page bg-admin-card-bg text-text-on-page placeholder:text-admin-placeholder px-3 py-2.5 focus:outline-none focus:ring-2 focus-ring-primary transition-all"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            placeholder="30"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-sans font-semibold text-text-muted-on-page mb-1.5 uppercase tracking-wider">
            Category
          </label>
          <select
            className="w-full border rounded-xl border-border-on-page bg-admin-card-bg text-text-on-page px-3 py-2.5 focus:outline-none focus:ring-2 focus-ring-primary transition-all"
            value={category}
            onChange={(e) => setCategory(e.target.value as (typeof CATEGORIES)[number])}
          >
            <option value="" disabled>Select a category</option>
            {CATEGORIES.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </div>
        <div className="md:col-span-4">
          <label className="block text-xs font-sans font-semibold text-text-muted-on-page mb-1.5 uppercase tracking-wider">
            Image URL
          </label>
          <input
            className="w-full border rounded-xl border-border-on-page bg-admin-card-bg text-text-on-page placeholder:text-admin-placeholder px-3 py-2.5 focus:outline-none focus:ring-2 focus-ring-primary transition-all"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://snipboard.io/example.jpg"
          />
        </div>
        <button
          className="md:col-span-6 px-4 py-3 rounded-xl bg-primary text-text-on-primary font-sans font-semibold text-sm hover:bg-primary-hover transition-all focus:outline-none focus:ring-2 focus-ring-primary disabled:opacity-100 disabled:cursor-not-allowed disabled:bg-menu-card-disabled-bg disabled:text-menu-card-disabled-text"
          disabled={!name || !price || !stock || !category}
        >
          Add Item
        </button>
      </form>
      {msg && (
        <p className={`text-sm font-sans ${msg.startsWith("Item added") ? "text-success" : "text-danger"}`}>
          {msg}
        </p>
      )}
    </div>
  )
}

