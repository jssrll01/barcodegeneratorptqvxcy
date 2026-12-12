import { Suspense, useEffect, useRef } from 'react'
import { BottomNav } from '../components/BottomNav'
import { ErrorBoundary } from '../components/ui/ErrorBoundary'
import { ConnectionNotice } from '../features/network/ConnectionNotice'
import { Onboarding } from '../features/onboarding/Onboarding'
import { PwaBanners } from '../features/pwa/PwaBanners'
import { ShortcutsPanel } from '../features/shortcuts/ShortcutsPanel'
import { useGlobalShortcuts } from '../features/shortcuts/shortcuts'
import { StorageNotice } from '../features/storage/StorageNotice'
import { announce } from '../utils/announce'
import { useRouter } from './Router'
import { matchRoute } from './routes'

export default function AppShell() {
  const { path } = useRouter()
  const route = matchRoute(path)
  const mainRef = useRef(null)
  useGlobalShortcuts()

  useEffect(() => {
    const splash = document.getElementById('splash')
    if (!splash) return undefined
    splash.classList.add('is-done')
    const timer = setTimeout(() => splash.remove(), 300)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    document.title = `${route.title} - Barcoder`
    announce(route.title)
    mainRef.current?.focus({ preventScroll: true })
  }, [route])

  return (
    <div className="app">
      <button type="button" className="skip-link" onClick={() => mainRef.current?.focus()}>Skip to content</button>
      <BottomNav section={route.section} />
      <main id="main" ref={mainRef} tabIndex={-1} className="app-main">
        <div className="page-scroll" key={route.id}>
          <ErrorBoundary resetKey={path}>
            <Suspense fallback={<route.Skeleton />}>
              <route.Page />
            </Suspense>
          </ErrorBoundary>
        </div>
        <PwaBanners />
      </main>
      <Onboarding />
      <ShortcutsPanel />
      <ConnectionNotice />
      <StorageNotice />
    </div>
  )
}
