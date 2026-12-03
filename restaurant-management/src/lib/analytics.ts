import { Order } from "@/types"

export type Period = "week" | "month" | "all"

export function orderDate(order: Order): Date | null {
  const rec = order as unknown as Record<string, unknown>
  const raw = rec.created ?? rec.createdAt ?? rec.timestamp ?? rec.date
  if (raw == null) return null
  const d = new Date(raw as string | number)
  return Number.isNaN(d.getTime()) ? null : d
}

/** Filters by period when a real date exists; keeps undated orders. */
export function filterByPeriod(orders: Order[], period: Period, now?: number): Order[] {
  if (period === "all" || now == null) return orders
  const span = period === "week" ? 7 * 86400000 : 30 * 86400000
  return orders.filter((o) => {
    const d = orderDate(o)
    return d ? now - d.getTime() <= span : true
  })
}

export interface BestSeller {
  name: string
  qty: number
  revenue: number
}

export function bestSellers(orders: Order[], n = 5): BestSeller[] {
  const map = new Map<string, BestSeller>()
  for (const o of orders) {
    const key = o.itemName
    const cur = map.get(key) ?? { name: key, qty: 0, revenue: 0 }
    cur.qty += Number(o.qty || 0)
    cur.revenue += Number(o.total || 0)
    map.set(key, cur)
  }
  return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, n)
}

/** Cumulative approved revenue, chronological (by date, else id). */
export function cumulativeRevenue(orders: Order[]): { index: number; revenue: number }[] {
  const sorted = [...orders].sort((a, b) => {
    const da = orderDate(a)?.getTime() ?? Number(a.id)
    const db = orderDate(b)?.getTime() ?? Number(b.id)
    return da - db
  })
  let sum = 0
  return sorted.map((o, i) => {
    if (o.orderStatus) sum += Number(o.total || 0)
    return { index: i + 1, revenue: sum }
  })
}

export function totalRevenue(orders: Order[]): number {
  return orders
    .filter((o) => o.orderStatus)
    .reduce((sum, o) => sum + Number(o.total || 0), 0)
}