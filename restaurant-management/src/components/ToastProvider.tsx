"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react"
import { CheckCircle, Minus, Trash2, AlertTriangle, X } from "lucide-react"

type ToastType = "success" | "minus" | "removed" | "warning"

interface ToastItem {
  id: string
  type: ToastType
  message: string
  updatedAt: number
}

interface ToastContextType {
  success: (message: string, id?: string) => void
  minus: (message: string, id?: string) => void
  removed: (message: string, id?: string) => void
  warning: (message: string, id?: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

const DURATION = 2500
const MAX_VISIBLE = 3

const CONFIG: Record<
  ToastType,
  { icon: typeof CheckCircle; color: string }
> = {
  success: { icon: CheckCircle, color: "#875638" },
  minus: { icon: Minus, color: "#78665A" },
  removed: { icon: Trash2, color: "#704030" },
  warning: { icon: AlertTriangle, color: "#D9B98C" },
}

function Toast({
  toast,
  onClose,
}: {
  toast: ToastItem
  onClose: (id: string) => void
}) {
  const { icon: Icon, color } = CONFIG[toast.type]
  const [mounted, setMounted] = useState(false)
  const [leaving, setLeaving] = useState(false)

  const remaining = useRef(DURATION)
  const startedAt = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function clear() {
    if (timer.current) {
      clearTimeout(timer.current)
      timer.current = null
    }
  }

  function dismiss() {
    clear()
    setLeaving(true)
    setTimeout(() => onClose(toast.id), 200)
  }

  function schedule() {
    clear()
    startedAt.current = Date.now()
    timer.current = setTimeout(dismiss, remaining.current)
  }

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    remaining.current = DURATION
    schedule()
    return clear
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast.updatedAt])

  function onMouseEnter() {
    if (leaving) return
    clear()
    remaining.current = Math.max(
      0,
      remaining.current - (Date.now() - startedAt.current)
    )
  }

  function onMouseLeave() {
    if (leaving) return
    schedule()
  }

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`pointer-events-auto flex items-stretch w-[320px] max-w-[calc(100vw-32px)] rounded-[14px] border border-[#E9D8C3] bg-[#F7F5F1] overflow-hidden transition-all duration-200 ${
        leaving || !mounted
          ? "translate-x-4 opacity-0"
          : "translate-x-0 opacity-100"
      }`}
      style={{ boxShadow: "0 8px 24px rgba(59,36,24,0.14)" }}
    >
      <span className="w-[3px] shrink-0" style={{ background: color }} />
      <div className="flex items-center gap-3 flex-1 px-3 py-3">
        <Icon size={18} strokeWidth={2} style={{ color }} className="shrink-0" />
        <span className="flex-1 text-sm font-sans text-text leading-snug">
          {toast.message}
        </span>
        <button
          onClick={dismiss}
          aria-label="Dismiss notification"
          className="shrink-0 text-text-muted hover:text-text transition-colors"
        >
          <X size={14} strokeWidth={2} />
        </button>
      </div>
    </div>
  )
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const show = useCallback((type: ToastType, message: string, id?: string) => {
    const toastId = id ?? `${type}-${Date.now()}-${Math.random()}`
    setToasts((prev) => {
      const next: ToastItem = {
        id: toastId,
        type,
        message,
        updatedAt: Date.now(),
      }
      const rest = prev.filter((t) => t.id !== toastId)
      return [next, ...rest].slice(0, MAX_VISIBLE)
    })
  }, [])

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const api: ToastContextType = {
    success: (m, id) => show("success", m, id),
    minus: (m, id) => show("minus", m, id),
    removed: (m, id) => show("removed", m, id),
    warning: (m, id) => show("warning", m, id),
  }

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="fixed top-[80px] right-4 z-[100] flex flex-col items-end gap-2 pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onClose={remove} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error("useToast must be used within ToastProvider")
  return ctx
}

