interface StatusBadgeProps {
  approved: boolean
  paid: boolean
  variant?: "light" | "dark"
}

export default function StatusBadge({ approved, paid, variant = "dark" }: StatusBadgeProps) {
  const light = variant === "light"

  const neutral = light
    ? "bg-[rgba(92,92,99,0.12)] text-text-muted-on-page border-border-on-page"
    : "bg-[rgba(161,161,170,0.15)] text-text-muted border-border/50"
  const approvedCls = light
    ? "bg-[rgba(52,211,153,0.15)] text-[#047857] border-success/40"
    : "bg-[rgba(52,211,153,0.15)] text-success border-success/30"
  const paidCls = light
    ? "bg-[rgba(251,191,36,0.15)] text-[#B45309] border-warning/40"
    : "bg-[rgba(251,191,36,0.15)] text-warning border-warning/30"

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