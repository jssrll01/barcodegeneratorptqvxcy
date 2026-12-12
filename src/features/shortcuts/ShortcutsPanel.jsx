import { useEffect, useState } from 'react'
import { Modal } from '../../components/ui/Dialog'
import { onAppEvent } from '../../utils/appEvents'
import { SHORTCUTS } from './shortcuts'

export function ShortcutsPanel() {
  const [open, setOpen] = useState(false)

  useEffect(() => onAppEvent('shortcuts:open', () => setOpen(true)), [])

  return (
    <Modal open={open} onClose={() => setOpen(false)} size="sm" title="Keyboard shortcuts" description="For devices with a physical keyboard.">
      <div>
        {SHORTCUTS.map((item) => (
          <div key={item.label} className="shortcut-row">
            <span>{item.label}</span>
            <span className="row" style={{ gap: 'var(--s-1)' }}>
              {item.keys.map((key) => <kbd key={key} className="kbd">{key}</kbd>)}
            </span>
          </div>
        ))}
      </div>
    </Modal>
  )
}
