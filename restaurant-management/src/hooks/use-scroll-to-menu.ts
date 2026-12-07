"use client"

import { useRouter, usePathname } from "next/navigation"

export function scrollToMenu() {
  const el = document.getElementById("menu")
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" })
  }
}

export function useScrollToMenu() {
  const router = useRouter()
  const pathname = usePathname()

  const goToMenu = () => {
    if (pathname === "/") {
      scrollToMenu()
    } else {
      sessionStorage.setItem("scrollToMenu", "true")
      router.push("/")
    }
  }

  return { goToMenu }
}
