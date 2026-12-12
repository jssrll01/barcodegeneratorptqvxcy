import { useId } from 'react'

export function Toggle({ checked, onChange, label, description, disabled }) {
  const id = useId()
  return (
    <div className="field-row">
      <div className="field-row-text">
        <label htmlFor={id} className="field-label">{label}</label>
        {description && <span className="field-hint">{description}</span>}
      </div>
      <button id={id} type="button" role="switch" aria-checked={checked} disabled={disabled} className="switch" onClick={() => onChange(!checked)}>
        <span className="switch-thumb" />
      </button>
    </div>
  )
}
