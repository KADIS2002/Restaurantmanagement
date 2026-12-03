"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

interface MenuSearchContextValue {
  search: string
  setSearch: (search: string) => void
}

const MenuSearchContext = createContext<MenuSearchContextValue | null>(null)

export function MenuSearchProvider({ children }: { children: ReactNode }) {
  const [search, setSearch] = useState("")

  return (
    <MenuSearchContext.Provider value={{ search, setSearch }}>
      {children}
    </MenuSearchContext.Provider>
  )
}

export function useMenuSearch() {
  const context = useContext(MenuSearchContext)
  if (!context) throw new Error("useMenuSearch must be used within MenuSearchProvider")
  return context
}
