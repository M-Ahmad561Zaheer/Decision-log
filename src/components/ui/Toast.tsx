import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Check } from 'lucide-react'

interface Toast {
  id: number
  message: string
}

const ToastContext = createContext<(message: string) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null)
  const counter = useRef(0)
  const timer = useRef<number | undefined>(undefined)

  const show = useCallback((message: string) => {
    counter.current += 1
    setToast({ id: counter.current, message })
  }, [])

  useEffect(() => {
    if (!toast) return
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timer.current)
  }, [toast])

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/* Always rendered so screen readers pick up changes. */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 sm:bottom-6 sm:justify-end sm:px-6"
      >
        {toast && (
          <div
            key={toast.id}
            className="pointer-events-auto flex animate-toast-in items-center gap-2.5 rounded-md bg-ink py-2.5 pl-3 pr-4 text-sm text-paper shadow-float"
          >
            <span className="grid size-5 place-items-center rounded-full bg-moss-500/30 text-moss-200">
              <Check className="size-3.5" aria-hidden strokeWidth={2.5} />
            </span>
            {toast.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
