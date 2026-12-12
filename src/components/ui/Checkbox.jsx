import { Check, Minus } from 'lucide-react'

export function Checkbox({ checked, indeterminate = false, onChange, label, disabled }) {
  const state = indeterminate ? 'mixed' : checked
  return (
    <button type="button" role="checkbox" aria-checked={state} disabled={disabled} className="check" onClick={() => onChange(!checked)}>
      <span className="check-box">{indeterminate ? <Minus aria-hidden="true" /> : <Check aria-hidden="true" />}</span>
      {label && <span>{label}</span>}
    </button>
  )
}
