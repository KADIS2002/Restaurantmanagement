"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const authed = localStorage.getItem("admin_auth") === "true"
    setReady(true)
    if (!authed) router.replace("/admin/login")
  }, [router])

  if (!ready) return null
  return <>{children}</>
}
