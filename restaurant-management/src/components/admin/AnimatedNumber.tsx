"use client"

import { useEffect, useState } from "react"
import { animate } from "framer-motion"

export default function AnimatedNumber({
  value,
  format,
}: {
  value: number
  format?: (n: number) => string
}) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 1.1,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(v),
    })
    return () => controls.stop()
  }, [value])

  return <>{(format ?? ((n) => Math.round(n).toLocaleString("en-IN")))(display)}</>
}
