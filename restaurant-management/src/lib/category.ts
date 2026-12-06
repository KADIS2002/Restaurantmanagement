export type MenuCategory = "Hot Ones" | "Cold Ones" | "Bitables"

export const CATEGORY_BY_ID: Record<number, MenuCategory> = {
  // Hot Ones
  1: "Hot Ones",
  2: "Hot Ones",
  5: "Hot Ones",
  7: "Hot Ones",
  8: "Hot Ones",
  9: "Hot Ones",
  11: "Hot Ones",
  12: "Hot Ones",
  // Cold Ones
  3: "Cold Ones",
  4: "Cold Ones",
  6: "Cold Ones",
  10: "Cold Ones",
  13: "Cold Ones",
  // Bitables
  14: "Bitables",
  15: "Bitables",
  16: "Bitables",
  17: "Bitables",
  18: "Bitables",
}

const LOCALSTORAGE_PREFIX = "itemcat_"

export function readItemCategory(id: number | string, name: string): MenuCategory | null {
  if (typeof window === "undefined") return null
  try {
    const byId = window.localStorage.getItem(`${LOCALSTORAGE_PREFIX}${id}`)
    if (byId === "Hot Ones" || byId === "Cold Ones" || byId === "Bitables") return byId
    const byName = window.localStorage.getItem(`${LOCALSTORAGE_PREFIX}${name}`)
    if (byName === "Hot Ones" || byName === "Cold Ones" || byName === "Bitables") return byName
  } catch {
    /* ignore quota / serialization errors */
  }
  return null
}

export function writeItemCategory(id: number | string, name: string, category: MenuCategory): void {
  if (typeof window === "undefined") return
  try {
    const key = id != null && String(id).trim() !== "" ? String(id) : name
    window.localStorage.setItem(`${LOCALSTORAGE_PREFIX}${key}`, category)
    if (key !== name) {
      window.localStorage.setItem(`${LOCALSTORAGE_PREFIX}${name}`, category)
    }
  } catch {
    /* ignore quota / serialization errors */
  }
}

export function keywordCategory(name: string): MenuCategory | null {
  const s = name.toLowerCase()
  if (/\b(cake|brownie|waffle|cheesecake)\b/.test(s)) return "Bitables"
  if (/\b(iced|cold|frappe|shake)\b/.test(s)) return "Cold Ones"
  return null
}

/**
 * Resolve a category for an item using the required priority:
 * (a) category saved in localStorage for that item Id/name
 * (b) CATEGORY_BY_ID[id]
 * (c) keyword detection on the name
 * (d) otherwise Hot Ones
 */
export function resolveCategory(item: { id: number | string; name: string }): MenuCategory {
  const saved = readItemCategory(item.id, item.name)
  if (saved) return saved

  const numericId = typeof item.id === "number" ? item.id : Number(item.id)
  if (!Number.isNaN(numericId)) {
    const mapped = CATEGORY_BY_ID[numericId]
    if (mapped) return mapped
  }

  const kw = keywordCategory(item.name)
  if (kw) return kw

  return "Hot Ones"
}

export function categoryMatches(itemCategory: string | null | undefined, active: string): boolean {
  if (active === "All") return true
  const cat = String(itemCategory ?? "").toLowerCase().trim()
  return cat === active.toLowerCase().trim()
}
