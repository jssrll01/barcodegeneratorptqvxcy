import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Sheet } from './Dialog'
import { cx } from '../../utils/cx'
import { registerOverlay } from '../../utils/overlayStack'
import { useMediaQuery } from '../../hooks/useMediaQuery'

export function Popover({ anchorRef, onClose, children, className }) {
  const panelRef = useRef(null)
  const closeRef = useRef(onClose)
  const [position, setPosition] = useState(null)
  closeRef.current = onClose

  useLayoutEffect(() => {
    const anchor = anchorRef.current.getBoundingClientRect()
    const panel = panelRef.current
    const height = panel.offsetHeight
    const width = panel.offsetWidth
    const spaceBelow = window.innerHeight - anchor.bottom
    const top = spaceBelow >= height + 8 || spaceBelow >= anchor.top ? anchor.bottom + 4 : anchor.top - height - 4
    const left = Math.max(8, Math.min(anchor.left, window.innerWidth - width - 8))
    setPosition({ top: Math.max(8, top), left, minWidth: anchor.width })
  }, [anchorRef])

  useEffect(() => {
    const close = () => closeRef.current()
    const onPointerDown = (event) => {
      const inside = panelRef.current.contains(event.target) || anchorRef.current.contains(event.target)
      if (!inside) close()
    }
    const unregister = registerOverlay(close)
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('resize', close)
    return () => {
      unregister()
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('resize', close)
    }
  }, [anchorRef])

  return createPortal(
    <div ref={panelRef} className={cx('popover', className)} style={position || { top: 0, left: 0, visibility: 'hidden' }}>
      {children}
    </div>,
    document.body
  )
}

export function AnchoredPanel({ anchorRef, onClose, title, children, className }) {
  const compact = useMediaQuery('(max-width: 640px)')
  if (compact) {
    return <Sheet open onClose={onClose} title={title}>{children}</Sheet>
  }
  return <Popover anchorRef={anchorRef} onClose={onClose} className={className}>{children}</Popover>
}
