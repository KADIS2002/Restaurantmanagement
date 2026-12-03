"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  const router = useRouter()

  useEffect(() => {
    let active = true
    fetch("/api/admin/session", { cache: "no-store" })
      .then((response) => {
        if (response.ok) {
          if (active) setReady(true)
        } else {
          router.replace("/admin/login")
        }
      })
      .catch(() => router.replace("/admin/login"))

    return () => {
      active = false
    }
  }, [router])

  if (!ready) return null
  return <>{children}</>
}

