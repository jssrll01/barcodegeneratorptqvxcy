import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { readItem, writeItem, subscribe, STORAGE_KEYS } from '../../services/storage'
import { DEFAULT_SETTINGS } from '../../services/settingsDefaults'
import { PALETTES } from '../../services/palettes'
import { useMediaQuery } from '../../hooks/useMediaQuery'

const SettingsContext = createContext(null)

export const useSettings = () => useContext(SettingsContext)

const INTENSITY = { soft: 0.7, standard: 1, vivid: 1.2 }
const DARK_CHROME = '#0c1413'

function merge(stored) {
  const valid = stored && typeof stored === 'object' && !Array.isArray(stored)
  return { ...DEFAULT_SETTINGS, ...(valid ? stored : {}) }
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => merge(readItem(STORAGE_KEYS.settings, null)))
  const settingsRef = useRef(settings)
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)')
  const systemReduce = useMediaQuery('(prefers-reduced-motion: reduce)')

  const resolvedTheme = settings.theme === 'system' ? (systemDark ? 'dark' : 'light') : settings.theme
  const reducedMotion = settings.motion === 'on' || (settings.motion === 'system' && systemReduce)

  useEffect(() => {
    const root = document.documentElement
    root.lang = settings.language
    root.dataset.theme = resolvedTheme
    root.dataset.palette = settings.palette
    root.dataset.text = settings.textSize
    root.dataset.density = settings.density
    root.dataset.corners = settings.corners
    root.dataset.anim = settings.animation
    root.dataset.motion = reducedMotion ? 'reduce' : 'full'
    root.style.setProperty('--intensity', String(INTENSITY[settings.accentIntensity] ?? 1))
    const palette = PALETTES.find((item) => item.id === settings.palette) || PALETTES[0]
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', resolvedTheme === 'dark' ? DARK_CHROME : palette.themeColor)
  }, [settings, resolvedTheme, reducedMotion])

  useEffect(
    () =>
      subscribe(STORAGE_KEYS.settings, (value) => {
        const next = merge(value)
        if (JSON.stringify(next) === JSON.stringify(settingsRef.current)) return
        settingsRef.current = next
        setSettings(next)
      }),
    []
  )

  const update = useCallback((changes) => {
    const next = { ...settingsRef.current, ...changes }
    settingsRef.current = next
    setSettings(next)
    writeItem(STORAGE_KEYS.settings, next)
  }, [])

  const reset = useCallback(() => {
    const { onboardingDone, installDismissed } = settingsRef.current
    update({ ...DEFAULT_SETTINGS, onboardingDone, installDismissed })
  }, [update])

  const value = useMemo(() => ({ settings, update, reset, resolvedTheme, reducedMotion }), [settings, update, reset, resolvedTheme, reducedMotion])

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
