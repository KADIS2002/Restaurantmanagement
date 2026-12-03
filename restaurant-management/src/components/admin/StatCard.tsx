"use client"

import { motion } from "framer-motion"
import AnimatedNumber from "@/components/admin/AnimatedNumber"

export default function StatCard({
  label,
  value,
  caption,
  icon,
  iconClass = "text-sage-dark",
  format,
  index = 0,
}: {
  label: string
  value: number
  caption: string
  icon: React.ReactNode
  iconClass?: string
  format?: (n: number) => string
  index?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: "easeOut" }}
      whileHover={{ y: -4, scale: 1.01 }}
      className="rounded-2xl bg-card border border-border shadow-[0_2px_10px_rgba(48,35,28,0.05)] p-5 flex flex-col gap-3"
    >
      <div className="flex items-start justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          {label}
        </span>
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg bg-primary-tint ${iconClass}`}>
          {icon}
        </span>
      </div>
      <div className="font-serif font-bold text-3xl text-text leading-none">
        <AnimatedNumber value={value} format={format} />
      </div>
      <div className="text-xs text-text-secondary">{caption}</div>
    </motion.div>
  )
}
