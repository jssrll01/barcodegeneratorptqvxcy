import { useEffect, useId, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Button } from './Button'

const tidy = (number) => Math.round(number * 1000) / 1000

export function Stepper({ label, value, min = 0, max = 999999, step = 1, onChange, suffix, hint }) {
  const id = useId()
  const [draft, setDraft] = useState(String(value))
  useEffect(() => setDraft(String(value)), [value])

  const clamp = (number) => tidy(Math.min(max, Math.max(min, number)))

  function commit() {
    const number = Number(draft)
    if (draft.trim() === '' || Number.isNaN(number)) {
      setDraft(String(value))
      return
    }
    const next = clamp(number)
    setDraft(String(next))
    if (next !== value) onChange(next)
  }

  return (
    <div className="field">
      {label && <label htmlFor={id} className="field-label">{label}</label>}
      <div className="stepper">
        <Button iconOnly variant="secondary" icon={Minus} label={`Decrease ${label || 'value'}`} disabled={value <= min} onClick={() => onChange(clamp(value - step))} />
        <input
          id={id}
          className="input"
          inputMode="decimal"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => event.key === 'Enter' && commit()}
        />
        <Button iconOnly variant="secondary" icon={Plus} label={`Increase ${label || 'value'}`} disabled={value >= max} onClick={() => onChange(clamp(value + step))} />
        {suffix && <span className="field-hint">{suffix}</span>}
      </div>
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  )
}
