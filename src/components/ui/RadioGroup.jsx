import { useId, useRef } from 'react'

export function RadioGroup({ label, value, onChange, options, variant = 'list' }) {
  const refs = useRef([])
  const labelId = useId()
  const segmented = variant === 'segmented'
  const hasChecked = options.some((option) => option.value === value)

  function onKeyDown(event, index) {
    const forward = ['ArrowRight', 'ArrowDown']
    const backward = ['ArrowLeft', 'ArrowUp']
    if (![...forward, ...backward].includes(event.key)) return
    event.preventDefault()
    const next = (index + (forward.includes(event.key) ? 1 : -1) + options.length) % options.length
    refs.current[next]?.focus()
    onChange(options[next].value)
  }

  return (
    <div className="field">
      {label && <span id={labelId} className="field-label">{label}</span>}
      <div role="radiogroup" aria-labelledby={label ? labelId : undefined} className={segmented ? 'segmented' : 'radios'}>
        {options.map((option, index) => {
          const checked = option.value === value
          const Icon = option.icon
          return (
            <button
              key={option.value}
              ref={(node) => { refs.current[index] = node }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked || (!hasChecked && index === 0) ? 0 : -1}
              className={segmented ? 'seg' : 'radio'}
              onClick={() => onChange(option.value)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              {Icon && <Icon aria-hidden="true" />}
              {segmented ? (
                <span>{option.label}</span>
              ) : (
                <span className="radio-text">
                  <span className="radio-label">{option.label}</span>
                  {option.description && <span className="field-hint">{option.description}</span>}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function Segmented(props) {
  return <RadioGroup {...props} variant="segmented" />
}
