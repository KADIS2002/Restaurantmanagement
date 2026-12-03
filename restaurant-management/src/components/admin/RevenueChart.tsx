"use client"

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { Order } from "@/types"
import { cumulativeRevenue } from "@/lib/analytics"
import { formatINR } from "@/lib/currency"

export default function RevenueChart({ orders, height = 260 }: { orders: Order[]; height?: number }) {
  const data = cumulativeRevenue(orders)

  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center text-text-secondary text-sm"
        style={{ height }}
      >
        No revenue data yet
      </div>
    )
  }

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#875638" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#875638" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E9D8C3" vertical={false} />
          <XAxis
            dataKey="index"
            tick={{ fontSize: 11, fill: "#78665A" }}
            tickLine={false}
            axisLine={{ stroke: "#E9D8C3" }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#78665A" }}
            tickLine={false}
            axisLine={false}
            width={56}
            tickFormatter={(v) => formatINR(Number(v))}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #E9D8C3",
              fontSize: 12,
              background: "#FFFFFF",
            }}
            labelFormatter={(l) => `Order #${String(l)}`}
            formatter={(v) => [formatINR(Number(v)), "Revenue"]}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#3B2418"
            strokeWidth={2}
            fill="url(#revenueFill)"
            animationDuration={900}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

