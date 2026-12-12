import { useId, useRef, useState } from 'react'
import { Clock } from 'lucide-react'
import { Button } from './Button'
import { AnchoredPanel } from './Popover'
import { cx } from '../../utils/cx'
import { formatClock } from '../../utils/date'

const HOURS = Array.from({ length: 24 }, (_, index) => String(index).padStart(2, '0'))
const MINUTES = Array.from({ length: 12 }, (_, index) => String(index * 5).padStart(2, '0'))

export function TimePicker({ label, value, onChange, placeholder = 'Select a time', hint }) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef(null)
  const uid = useId()
  const [hours = '', minutes = ''] = value ? value.split(':') : []

  const setPart = (nextHours, nextMinutes) => onChange(`${nextHours || '00'}:${nextMinutes || '00'}`)

  return (
    <div className="field">
      {label && <span id={`${uid}-label`} className="field-label">{label}</span>}
      <button
        ref={triggerRef}
        type="button"
        className="input select-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={label ? `${uid}-label` : undefined}
        onClick={() => setOpen((current) => !current)}
      >
        <span className={cx('select-value', !value && 'is-placeholder')}>{value ? formatClock(value) : placeholder}</span>
        <Clock aria-hidden="true" />
      </button>
      {open && (
        <AnchoredPanel anchorRef={triggerRef} onClose={() => setOpen(false)} title={label || placeholder}>
          <div className="time-cols">
            <div className="time-col" role="group" aria-label="Hours">
              {HOURS.map((hour) => (
                <button key={hour} type="button" className="time-item" aria-pressed={hour === hours} onClick={() => setPart(hour, minutes)}>{hour}</button>
              ))}
            </div>
            <div className="time-col" role="group" aria-label="Minutes">
              {MINUTES.map((minute) => (
                <button key={minute} type="button" className="time-item" aria-pressed={minute === minutes} onClick={() => setPart(hours, minute)}>{minute}</button>
              ))}
            </div>
          </div>
          <div className="cal-foot" style={{ padding: '0 var(--s-3) var(--s-3)' }}>
            <Button size="sm" variant="ghost" onClick={() => { onChange(''); setOpen(false) }}>Clear</Button>
            <Button size="sm" variant="primary" onClick={() => setOpen(false)}>Done</Button>
          </div>
        </AnchoredPanel>
      )}
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  )
}
