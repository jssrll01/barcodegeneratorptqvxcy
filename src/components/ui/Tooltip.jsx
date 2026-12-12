import { cloneElement, useId, useRef, useState } from 'react'

export function Tooltip({ label, children, side = 'top' }) {
  const [open, setOpen] = useState(false)
  const timer = useRef(0)
  const id = useId()

  const show = () => {
    clearTimeout(timer.current)
    setOpen(true)
  }
  const hide = () => {
    clearTimeout(timer.current)
    setOpen(false)
  }

  return (
    <span
      className="tip"
      onPointerEnter={(event) => event.pointerType === 'mouse' && show()}
      onPointerLeave={hide}
      onPointerDown={(event) => {
        if (event.pointerType === 'touch') {
          show()
          timer.current = setTimeout(hide, 1800)
        }
      }}
      onFocus={show}
      onBlur={hide}
    >
      {cloneElement(children, { 'aria-describedby': open ? id : undefined })}
      {open && <span role="tooltip" id={id} className={`tip-bubble tip-${side}`}>{label}</span>}
    </span>
  )
}
