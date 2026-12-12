import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { registerSW } from 'virtual:pwa-register'
import { useToast } from '../../components/ui/Toast'

const PwaContext = createContext(null)

export const usePwa = () => useContext(PwaContext)

// The install event can fire before React mounts, so it is captured at module load.
let deferredPrompt = null
let updateServiceWorker = null
let registered = false
const promptListeners = new Set()

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  deferredPrompt = event
  promptListeners.forEach((listener) => listener(event))
})

const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true

export function PwaProvider({ children }) {
  const toast = useToast()
  const [installEvent, setInstallEvent] = useState(() => deferredPrompt)
  const [installed, setInstalled] = useState(isStandalone)
  const [updateReady, setUpdateReady] = useState(false)

  useEffect(() => {
    if (registered) return
    registered = true
    updateServiceWorker = registerSW({
      onNeedRefresh: () => setUpdateReady(true),
      onOfflineReady: () =>
        toast.show({
          title: 'Ready to work offline',
          message: 'Barcoder is saved on this device and no longer needs a connection.',
          tone: 'success'
        })
    })
  }, [toast])

  useEffect(() => {
    const onPrompt = (event) => setInstallEvent(event)
    const onInstalled = () => {
      deferredPrompt = null
      setInstalled(true)
      setInstallEvent(null)
    }
    promptListeners.add(onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      promptListeners.delete(onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const promptInstall = useCallback(async () => {
    if (!installEvent) return 'unavailable'
    installEvent.prompt()
    const choice = await installEvent.userChoice
    deferredPrompt = null
    setInstallEvent(null)
    return choice.outcome
  }, [installEvent])

  const applyUpdate = useCallback(() => {
    Promise.resolve(updateServiceWorker ? updateServiceWorker(true) : null).catch(() => window.location.reload())
  }, [])

  const dismissUpdate = useCallback(() => setUpdateReady(false), [])

  const value = useMemo(
    () => ({ canInstall: Boolean(installEvent) && !installed, installed, promptInstall, updateReady, applyUpdate, dismissUpdate }),
    [installEvent, installed, promptInstall, updateReady, applyUpdate, dismissUpdate]
  )

  return <PwaContext.Provider value={value}>{children}</PwaContext.Provider>
}
