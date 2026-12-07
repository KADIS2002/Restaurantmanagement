"use client"

import Link from "next/link"
import { motion, type Variants } from "framer-motion"
import { ArrowDownRight, ArrowRight } from "lucide-react"
import { useScrollToMenu, scrollToMenu } from "@/hooks/use-scroll-to-menu"

const content: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.18 } },
}

const line: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: "easeOut" } },
}

export default function Hero() {
  const { goToMenu } = useScrollToMenu()
  return (
    <section className="w-full px-4 pb-8 pt-4 md:px-7 md:pb-12 md:pt-6">
      <div className="relative isolate min-h-[590px] overflow-hidden rounded-[32px] bg-[#30231C] shadow-[0_28px_80px_rgba(48,35,28,0.20)] sm:min-h-[640px] md:rounded-[40px] lg:min-h-[min(720px,calc(100vh-8rem))]">
        <motion.img
          src="/images/soof-cafe-interior.webp"
          alt="Warm, plant-filled café interior with wooden tables and softly glowing pendant lights"
          fetchPriority="high"
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.8, ease: "easeOut" }}
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#3B2418]/90 via-[#3B2418]/55 to-[#3B2418]/15" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#3B2418]/50 via-transparent to-[#3B2418]/10" />

        <motion.div
          variants={content}
          initial="hidden"
          animate="show"
          className="flex min-h-[590px] items-center px-7 py-16 sm:min-h-[640px] sm:px-12 md:px-16 lg:min-h-[min(720px,calc(100vh-8rem))] lg:px-20"
        >
          <div className="max-w-3xl text-white">
            <motion.p variants={line} className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.28em] text-[#E9D8C3] sm:text-sm">
              <span className="h-px w-9 bg-[#D9B98C]" />
              Welcome to SOOF CAFÉ
            </motion.p>

            <h1 className="mb-6 font-serif text-5xl font-bold leading-[1.03] tracking-[-0.035em] text-[#F7F5F1] sm:text-6xl md:text-7xl lg:text-[5.5rem]">
              <motion.span variants={line} className="block">A Little Sip of</motion.span>
              <motion.span variants={line} className="block italic text-[#E9D8C3]">Happiness.</motion.span>
            </h1>

            <motion.p variants={line} className="mb-9 max-w-xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
              Discover handcrafted coffee, irresistible desserts, and beautiful moments. Your perfect café experience starts here.
            </motion.p>

            <motion.div variants={line} className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#menu"
                onClick={(event) => {
                  event.preventDefault()
                  goToMenu()
                }}
                className="group inline-flex h-14 items-center justify-center gap-3 rounded-full bg-[#F7F5F1] px-7 text-sm font-semibold text-[#3B2418] shadow-lg transition duration-300 hover:-translate-y-0.5 hover:bg-[#E9D8C3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E9D8C3]"
              >
                Explore Our Menu
                <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
              </a>
              <Link
                href="/user/cart"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-white/45 bg-white/5 px-7 text-sm font-semibold text-white backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:bg-white/15"
              >
                Order Now
                <ArrowDownRight size={16} />
              </Link>
            </motion.div>
          </div>
        </motion.div>

        <div className="absolute bottom-7 right-8 hidden items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-white/75 md:flex">
          <span className="h-px w-10 bg-white/50" />
          Made for slow moments
        </div>
      </div>
    </section>
  )
}

