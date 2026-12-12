import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'

const ToastContext = createContext(null)
const ICONS = { success: CircleCheck, error: CircleAlert, warning: TriangleAlert, info: Info }

export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())
  const nextId = useRef(1)

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    setToasts((list) => list.filter((toast) => toast.id !== id))
  }, [])

  const show = useCallback(
    ({ title, message, tone = 'info', action, duration }) => {
      const id = nextId.current++
      setToasts((list) => [...list.slice(-2), { id, title, message, tone, action }])
      const lifetime = duration ?? (action ? 7000 : 4000)
      if (lifetime > 0) timers.current.set(id, setTimeout(() => dismiss(id), lifetime))
      return id
    },
    [dismiss]
  )

  const value = useMemo(() => ({ show, dismiss }), [show, dismiss])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {createPortal(
        <div className="toasts" role="status" aria-live="polite">
          {toasts.map((toast) => {
            const Icon = ICONS[toast.tone]
            return (
              <div key={toast.id} className={`toast toast-${toast.tone}`}>
                <Icon aria-hidden="true" />
                <div className="toast-text">
                  <strong>{toast.title}</strong>
                  {toast.message && <span>{toast.message}</span>}
                </div>
                {toast.action && (
                  <button
                    type="button"
                    className="toast-action"
                    onClick={() => {
                      toast.action.onAction()
                      dismiss(toast.id)
                    }}
                  >
                    {toast.action.label}
                  </button>
                )}
              </div>
            )
          })}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  )
}
