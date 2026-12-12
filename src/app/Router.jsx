import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useDialogs } from '../components/ui/Confirm'

const RouterContext = createContext(null)

export const useRouter = () => useContext(RouterContext)

export const HOME_PATH = '/scan'

function readPath() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  return path === '/' ? HOME_PATH : path
}

// History layout: one sentinel entry below the app entry. Pressing back onto the
// sentinel asks before leaving. Tabs replace the entry, sub pages push one.
export function RouterProvider({ children }) {
  const dialogs = useDialogs()
  const dialogsRef = useRef(dialogs)
  dialogsRef.current = dialogs
  const [path, setPath] = useState(readPath)
  const leaving = useRef(false)
  const asking = useRef(false)

  useEffect(() => {
    const state = window.history.state
    if (!state || (!state.app && !state.sentinel)) {
      const start = readPath()
      window.history.replaceState({ sentinel: true }, '', start)
      window.history.pushState({ app: true, depth: 0 }, '', start)
      setPath(start)
    }

    async function onPopState(event) {
      if (leaving.current) return
      if (event.state && event.state.sentinel) {
        if (asking.current) return
        asking.current = true
        const leave = await dialogsRef.current.confirm({
          title: 'Leave Barcoder?',
          message: 'Going back again closes the app. Your saved codes and settings stay on this device.',
          confirmLabel: 'Leave',
          cancelLabel: 'Stay'
        })
        asking.current = false
        if (leave) {
          leaving.current = true
          window.history.back()
          setTimeout(() => {
            leaving.current = false
          }, 800)
        } else {
          window.history.pushState({ app: true, depth: 0 }, '', readPath())
        }
        return
      }
      setPath(readPath())
    }

    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = useCallback((to, options = {}) => {
    if (to === readPath()) return
    const depth = options.replace ? 0 : ((window.history.state && window.history.state.depth) || 0) + 1
    window.history[options.replace ? 'replaceState' : 'pushState']({ app: true, depth }, '', to)
    setPath(to)
  }, [])

  const back = useCallback(
    (fallback = HOME_PATH) => {
      const depth = (window.history.state && window.history.state.depth) || 0
      if (depth > 0) window.history.back()
      else navigate(fallback, { replace: true })
    },
    [navigate]
  )

  const value = useMemo(() => ({ path, navigate, back }), [path, navigate, back])

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}
