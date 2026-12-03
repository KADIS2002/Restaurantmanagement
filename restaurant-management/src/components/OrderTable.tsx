import { Order } from "@/types"
import StatusBadge from "@/components/StatusBadge"
import { formatINR } from "@/lib/currency"

interface OrderTableProps {
  orders: Order[]
  onUpdate?: (orderId: number | string, field: "orderStatus" | "paymentStatus", value: boolean) => void
  canEdit?: boolean
  variant?: "light" | "dark"
  onRowClick?: (order: Order) => void
  scrollable?: boolean
}

export default function OrderTable({ orders, onUpdate, canEdit = false, variant = "dark", onRowClick, scrollable = false }: OrderTableProps) {
  const light = variant === "light"

  const wrap = light
    ? "rounded-2xl border border-border-on-page bg-admin-card-bg overflow-hidden shadow-[0_8px_24px_rgba(48,35,28,0.08)]"
    : "rounded-2xl border border-border bg-surface overflow-hidden shadow-lg"
  const headRow = light ? "bg-bg" : "bg-surface-raised"
  const headText = light ? "text-text-muted-on-page" : "text-text-muted"
  const bodyDivide = light ? "divide-border-on-page" : "divide-border"
  const rowHover = light ? "hover:bg-bg" : "hover:bg-surface/50"
  const cellText = light ? "text-text-on-page" : "text-text"
  const actionBtn = light
    ? "border border-border-on-page text-text-on-page hover:bg-white hover:border-menu-card-hover-border"
    : "border border-border text-text-muted hover:bg-primary-tint hover:text-primary"

  return (
    <div className={wrap}>
      <div className={scrollable ? "max-w-full overflow-x-auto" : undefined}>
      <table className={`w-full text-left border-collapse divide-y divide-border ${scrollable ? "min-w-[620px]" : ""}`}>
        <thead>
          <tr className={headRow}>
            <th className={`px-4 py-3 text-left text-xs font-sans font-semibold uppercase tracking-wider ${headText}`}>
              Order ID
            </th>
            <th className={`px-4 py-3 text-left text-xs font-sans font-semibold uppercase tracking-wider ${headText}`}>
              Item
            </th>
            <th className={`px-4 py-3 text-center text-xs font-sans font-semibold uppercase tracking-wider ${headText}`}>
              Qty
            </th>
            <th className={`px-4 py-3 text-right text-xs font-sans font-semibold uppercase tracking-wider ${headText}`}>
              Total
            </th>
            <th className={`px-4 py-3 text-left text-xs font-sans font-semibold uppercase tracking-wider ${headText}`}>
              Status
            </th>
            {canEdit && (
              <th className={`px-4 py-3 text-left text-xs font-sans font-semibold uppercase tracking-wider ${headText}`}>
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody className={`divide-y ${bodyDivide}`}>
          {orders.map((order) => (
            <tr
              key={order.id}
              onClick={onRowClick ? () => onRowClick(order) : undefined}
              className={`${rowHover} transition-colors ${onRowClick ? "cursor-pointer" : ""}`}
            >
              <td className={`px-4 py-3 text-sm font-medium ${cellText}`}>#{order.id}</td>
              <td className={`px-4 py-3 text-sm ${cellText}`}>{order.itemName}</td>
              <td className={`px-4 py-3 text-sm text-center ${cellText}`}>{order.qty}</td>
              <td className={`px-4 py-3 text-sm text-right font-medium ${cellText}`}>
                {formatINR(order.total)}
              </td>
              <td className="px-4 py-3">
                <StatusBadge approved={order.orderStatus} paid={order.paymentStatus} variant={variant} />
              </td>
              {canEdit && onUpdate ? (
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => onUpdate(order.id, "orderStatus", !order.orderStatus)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-sans font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${actionBtn}`}
                    >
                      {order.orderStatus ? "Unapprove" : "Approve"}
                    </button>
                    <button
                      onClick={() => onUpdate(order.id, "paymentStatus", !order.paymentStatus)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-sans font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${actionBtn}`}
                    >
                      {order.paymentStatus ? "Mark Unpaid" : "Mark Paid"}
                    </button>
                  </div>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  )
}
