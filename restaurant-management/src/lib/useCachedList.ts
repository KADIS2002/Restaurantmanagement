"use client"

import { useCallback, useEffect, useState } from "react"

export const CACHE_KEYS = {
  items: "coffee_items",
  orders: "coffee_orders",
} as const

export function readCache<T>(key: string): T | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function writeCache<T>(key: string, data: T): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(key, JSON.stringify(data))
  } catch {
    /* ignore quota / serialization errors */
  }
}

/**
 * Fetches a JSON array from `url`, hydrating instantly from localStorage
 * (keyed by `cacheKey`) so pages render without waiting on the network,
 * then revalidates in the background and on an interval.
 */
export function useCachedList<T>(url: string, cacheKey: string) {
  const [data, setDataState] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  // Hydrate from cache on mount (after hydration to avoid SSR mismatch).
  useEffect(() => {
    const t = setTimeout(() => {
      const cached = readCache<T[]>(cacheKey)
      if (cached) {
        setDataState(cached)
        setLoading(false)
      }
    }, 0)
    return () => clearTimeout(t)
  }, [cacheKey])

  const load = useCallback(async () => {
    try {
      const res = await fetch(url, { cache: "no-store" })
      const json = await res.json()
      if (json?.error) throw new Error(json.error)
      const list: T[] = Array.isArray(json) ? json : []
      setDataState(list)
      writeCache(cacheKey, list)
      setLastUpdated(new Date())
      setError("")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load")
    } finally {
      setLoading(false)
    }
  }, [url, cacheKey])

  const refresh = useCallback(() => {
    setLoading(true)
    setError("")
    load()
  }, [load])

  useEffect(() => {
    const initial = setTimeout(load, 0)
    const id = setInterval(load, 30000)
    return () => {
      clearTimeout(initial)
      clearInterval(id)
    }
  }, [load])

  const setData = useCallback(
    (updater: T[] | ((prev: T[]) => T[])) => {
      setDataState((prev) => {
        const next =
          typeof updater === "function"
            ? (updater as (p: T[]) => T[])(prev)
            : updater
        writeCache(cacheKey, next)
        return next
      })
    },
    [cacheKey]
  )

  return { data, loading, error, lastUpdated, refresh, setData }
}