import { useId } from 'react'

export function Slider({ label, value, min, max, step = 1, onChange, format = (v) => String(v), disabled, hint }) {
  const id = useId()
  const fill = max === min ? 0 : ((value - min) / (max - min)) * 100
  return (
    <div className="field">
      <div className="slider-head">
        <label htmlFor={id} className="field-label">{label}</label>
        <output htmlFor={id} className="slider-value">{format(value)}</output>
      </div>
      <input
        id={id}
        className="range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        style={{ '--fill': `${fill}%` }}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  )
}
