import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { Button } from './Button'
import { cx } from '../../utils/cx'
import { lockScroll, unlockScroll } from '../../utils/scrollLock'
import { registerOverlay } from '../../utils/overlayStack'

function useMountTransition(open, duration = 240) {
  const [mounted, setMounted] = useState(open)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (open) {
      setMounted(true)
      let inner = 0
      const outer = requestAnimationFrame(() => {
        inner = requestAnimationFrame(() => setVisible(true))
      })
      return () => {
        cancelAnimationFrame(outer)
        cancelAnimationFrame(inner)
      }
    }
    setVisible(false)
    const timer = setTimeout(() => setMounted(false), duration)
    return () => clearTimeout(timer)
  }, [open, duration])

  return [mounted, visible]
}

const FOCUSABLE = 'button:not(:disabled), [href], input:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'

function Dialog({ placement, open, onClose, title, description, children, footer, size = 'md', dismissible = true }) {
  const [mounted, visible] = useMountTransition(open)
  const panelRef = useRef(null)
  const titleId = useId()
  const closeRef = useRef(onClose)
  const dismissRef = useRef(dismissible)
  closeRef.current = onClose
  dismissRef.current = dismissible

  useEffect(() => {
    if (!mounted) return undefined
    const previous = document.activeElement
    lockScroll()
    const unregister = registerOverlay(() => {
      if (dismissRef.current) closeRef.current()
    })
    const panel = panelRef.current
    const target = panel.querySelector('[data-autofocus]') || panel
    target.focus({ preventScroll: true })
    return () => {
      unregister()
      unlockScroll()
      if (previous && previous.focus) previous.focus({ preventScroll: true })
    }
  }, [mounted])

  function onKeyDown(event) {
    if (event.key !== 'Tab') return
    const nodes = [...panelRef.current.querySelectorAll(FOCUSABLE)].filter((node) => node.offsetParent !== null)
    if (nodes.length === 0) {
      event.preventDefault()
      return
    }
    const first = nodes[0]
    const last = nodes[nodes.length - 1]
    const active = document.activeElement
    if (event.shiftKey && (active === first || active === panelRef.current)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  if (!mounted) return null

  return createPortal(
    <div className={cx('overlay', `overlay-${placement}`, visible && 'is-open')}>
      <div className="overlay-scrim" onClick={dismissible ? onClose : undefined} />
      <div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className={cx('panel', `panel-${size}`)} onKeyDown={onKeyDown}>
        {placement === 'bottom' && <div className="sheet-grip" aria-hidden="true" />}
        <header className="panel-head">
          <h2 id={titleId} className="panel-title">{title}</h2>
          {dismissible && <Button iconOnly size="sm" variant="ghost" icon={X} label="Close" onClick={onClose} />}
        </header>
        {description && <p className="panel-desc">{description}</p>}
        <div className="panel-body">{children}</div>
        {footer && <footer className="panel-foot">{footer}</footer>}
      </div>
    </div>,
    document.body
  )
}

export function Modal(props) {
  return <Dialog {...props} placement="center" />
}

export function Sheet(props) {
  return <Dialog {...props} placement="bottom" />
}
