import { Item, Order } from "@/types"

export const LOW_STOCK_THRESHOLD = 5

export type OrderStatus = "approved" | "pending" | "rejected"

/**
 * The data model only stores `orderStatus` (boolean): true = approved,
 * false = pending. There is no separate "rejected" value in the sheet,
 * so rejected is never produced here.
 */
export function getOrderStatus(order: Order): OrderStatus {
  return order.orderStatus ? "approved" : "pending"
}

export interface DashboardStats {
  revenue: number
  approvedCount: number
  pendingCount: number
  unpaidApproved: number
  paidApproved: number
  lowStockCount: number
  lowStockItems: Item[]
}

export function getDashboardStats(orders: Order[], items: Item[]): DashboardStats {
  const approved = orders.filter((o) => o.orderStatus)
  const pending = orders.filter((o) => !o.orderStatus)

  const revenue = approved.reduce((sum, o) => sum + Number(o.total || 0), 0)
  const unpaidApproved = approved
    .filter((o) => !o.paymentStatus)
    .reduce((sum, o) => sum + Number(o.total || 0), 0)
  const paidApproved = approved
    .filter((o) => o.paymentStatus)
    .reduce((sum, o) => sum + Number(o.total || 0), 0)

  const lowStockItems = items
    .filter((i) => Number(i.stock) <= LOW_STOCK_THRESHOLD)
    .sort((a, b) => Number(a.stock) - Number(b.stock))

  return {
    revenue,
    approvedCount: approved.length,
    pendingCount: pending.length,
    unpaidApproved,
    paidApproved,
    lowStockCount: lowStockItems.length,
    lowStockItems,
  }
}

/** Newest first (by numeric id), capped to n rows. */
export function getLatestOrders(orders: Order[], n = 6): Order[] {
  return sortOrdersNewestFirst(orders).slice(0, n)
}

type OrderWithMeta = Order & {
  created?: string | number
  createdAt?: string | number
  timestamp?: string | number
}

function createdValue(order: Order): number | null {
  const raw = (order as OrderWithMeta).created ??
    (order as OrderWithMeta).createdAt ??
    (order as OrderWithMeta).timestamp
  if (raw == null) return null
  const t = new Date(raw as string | number).getTime()
  return Number.isNaN(t) ? null : t
}

/**
 * Returns a new array sorted newest first. Uses the order's created
 * timestamp when present, otherwise falls back to the numeric id
 * (descending), so #10 sorts above #9. Never mutates the input.
 */
export function sortOrdersNewestFirst(orders: Order[]): Order[] {
  return [...orders].sort((a, b) => {
    const ca = createdValue(a)
    const cb = createdValue(b)
    if (ca != null && cb != null) return cb - ca
    return Number(b.id) - Number(a.id)
  })
}