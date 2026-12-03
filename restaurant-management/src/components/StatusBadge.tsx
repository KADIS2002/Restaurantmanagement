interface StatusBadgeProps {
  approved: boolean
  paid: boolean
  variant?: "light" | "dark"
}

export default function StatusBadge({ approved, paid, variant = "dark" }: StatusBadgeProps) {
  const light = variant === "light"

  const neutral = light
    ? "bg-[rgba(120,102,90,0.12)] text-text-muted-on-page border-border-on-page"
    : "bg-[rgba(120,102,90,0.15)] text-text-muted border-border/50"
  const approvedCls = light
    ? "bg-[rgba(135,86,56,0.15)] text-[#875638] border-success/40"
    : "bg-[rgba(135,86,56,0.15)] text-success border-success/30"
  const paidCls = light
    ? "bg-[rgba(217,185,140,0.28)] text-[#704030] border-warning/40"
    : "bg-[rgba(217,185,140,0.2)] text-warning border-warning/30"

  return (
    <div className="flex gap-2">
      <span className={`px-2.5 py-1 rounded-full text-[10px] font-sans font-bold uppercase tracking-tighter border ${approved ? approvedCls : neutral}`}>
        {approved ? "Approved" : "Pending"}
      </span>
      <span className={`px-2.5 py-1 rounded-full text-[10px] font-sans font-bold uppercase tracking-tighter border ${paid ? paidCls : neutral}`}>
        {paid ? "Paid" : "Unpaid"}
      </span>
    </div>
  )
}

