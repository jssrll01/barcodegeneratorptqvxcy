import { useEffect } from 'react'
import { NAV_ITEMS } from '../../app/routes'
import { useRouter } from '../../app/Router'
import { emitAppEvent } from '../../utils/appEvents'

export const SHORTCUTS = [
  ...NAV_ITEMS.map((item, index) => ({ keys: ['Alt', String(index + 1)], label: `Open ${item.label}` })),
  { keys: ['?'], label: 'Show keyboard shortcuts' },
  { keys: ['Esc'], label: 'Close a dialog, sheet or menu' },
  { keys: ['Enter'], label: 'Confirm the focused dialog action' }
]

export function useGlobalShortcuts() {
  const { navigate } = useRouter()

  useEffect(() => {
    function onKeyDown(event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey) return
      const typing = event.target instanceof Element && event.target.closest('input, textarea, [contenteditable="true"]')
      if (typing) return
      if (event.altKey) {
        const match = /^Digit([1-9])$/.exec(event.code)
        const item = match ? NAV_ITEMS[Number(match[1]) - 1] : null
        if (item) {
          event.preventDefault()
          navigate(item.path, { replace: true })
        }
        return
      }
      if (event.key === '?') {
        event.preventDefault()
        emitAppEvent('shortcuts:open')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [navigate])
}
