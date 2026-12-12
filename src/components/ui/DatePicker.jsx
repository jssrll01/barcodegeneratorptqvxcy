import { useId, useMemo, useRef, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './Button'
import { AnchoredPanel } from './Popover'
import { cx } from '../../utils/cx'
import { formatDate, parseISODate, toISODate } from '../../utils/date'

function Calendar({ value, onPick, min, max }) {
  const selected = parseISODate(value)
  const [cursor, setCursor] = useState(() => {
    const base = selected || new Date()
    return new Date(base.getFullYear(), base.getMonth(), 1)
  })

  const days = useMemo(() => {
    const start = new Date(cursor.getFullYear(), cursor.getMonth(), 1 - cursor.getDay())
    return Array.from({ length: 42 }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index))
  }, [cursor])

  const weekdays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(undefined, { weekday: 'narrow' }).format(new Date(2023, 0, 1 + index))),
    []
  )
  const monthLabel = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(cursor)
  const todayIso = toISODate(new Date())
  const shift = (amount) => setCursor((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1))

  return (
    <div className="cal">
      <div className="cal-head">
        <Button iconOnly size="sm" variant="ghost" icon={ChevronLeft} label="Previous month" onClick={() => shift(-1)} />
        <span className="cal-title" aria-live="polite">{monthLabel}</span>
        <Button iconOnly size="sm" variant="ghost" icon={ChevronRight} label="Next month" onClick={() => shift(1)} />
      </div>
      <div className="cal-grid">
        {weekdays.map((name, index) => <span key={index} className="cal-dow" aria-hidden="true">{name}</span>)}
        {days.map((day) => {
          const iso = toISODate(day)
          const blocked = Boolean((min && iso < min) || (max && iso > max))
          return (
            <button
              key={iso}
              type="button"
              disabled={blocked}
              aria-pressed={iso === value}
              aria-label={new Intl.DateTimeFormat(undefined, { dateStyle: 'full' }).format(day)}
              className={cx('cal-day', day.getMonth() !== cursor.getMonth() && 'is-outside', iso === todayIso && 'is-today')}
              onClick={() => onPick(iso)}
            >
              {day.getDate()}
            </button>
          )
        })}
      </div>
      <div className="cal-foot">
        <Button size="sm" variant="ghost" onClick={() => onPick('')}>Clear</Button>
        <Button size="sm" variant="ghost" onClick={() => onPick(todayIso)}>Today</Button>
      </div>
    </div>
  )
}

export function DatePicker({ label, value, onChange, min, max, placeholder = 'Select a date', hint }) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef(null)
  const uid = useId()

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
        <span className={cx('select-value', !value && 'is-placeholder')}>{value ? formatDate(value) : placeholder}</span>
        <CalendarDays aria-hidden="true" />
      </button>
      {open && (
        <AnchoredPanel anchorRef={triggerRef} onClose={() => setOpen(false)} title={label || placeholder}>
          <Calendar
            value={value}
            min={min}
            max={max}
            onPick={(next) => {
              onChange(next)
              setOpen(false)
            }}
          />
        </AnchoredPanel>
      )}
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  )
}
