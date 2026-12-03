"use client"

import { useCallback, useEffect, useRef, useState } from "react"

export const CACHE_KEYS = {
  items: "coffee_items",
  orders: "coffee_orders",
} as const

const GRACE_MS = 10000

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
 *
 * Polled results are merged by `id` and never overwrite a value that has a
 * pending/recent mutation (within GRACE_MS), so an optimistic update is not
 * reverted by a stale poll. Polling pauses while a mutation is in flight.
 */
export function useCachedList<T extends { id: number | string }>(
  url: string,
  cacheKey: string
) {
  const [data, setDataState] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const pendingRef = useRef<Map<string, { expected: Partial<T>; at: number }>>(
    new Map()
  )
  const inFlightRef = useRef(0)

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

  const mergePolled = useCallback((list: T[]): T[] => {
    const now = Date.now()
    const pending = pendingRef.current
    return list.map((item) => {
      const key = String(item.id)
      const p = pending.get(key)
      if (!p) return item
      const matches = Object.entries(p.expected).every(
        ([k, v]) => (item as Record<string, unknown>)[k] === v
      )
      if (matches) {
        pending.delete(key)
        return item
      }
      if (now - p.at < GRACE_MS) {
        return { ...item, ...p.expected }
      }
      pending.delete(key)
      return item
    })
  }, [])

  const load = useCallback(async () => {
    if (inFlightRef.current > 0) return
    try {
      const res = await fetch(url, { cache: "no-store" })
      const json = await res.json()
      if (json?.error) throw new Error(json.error)
      const list: T[] = Array.isArray(json) ? json : []
      const merged = mergePolled(list)
      setDataState(merged)
      writeCache(cacheKey, merged)
      setLastUpdated(new Date())
      setError("")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load")
    } finally {
      setLoading(false)
    }
  }, [url, cacheKey, mergePolled])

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

  const beginMutation = useCallback(() => {
    inFlightRef.current += 1
  }, [])

  const endMutation = useCallback(() => {
    inFlightRef.current = Math.max(0, inFlightRef.current - 1)
  }, [])

  const setPending = useCallback((id: number | string, expected: Partial<T>) => {
    pendingRef.current.set(String(id), { expected, at: Date.now() })
  }, [])

  const clearPending = useCallback((id: number | string) => {
    pendingRef.current.delete(String(id))
  }, [])

  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh,
    setData,
    beginMutation,
    endMutation,
    setPending,
    clearPending,
  }
}