import { useRef } from 'react'

export function Tabs({ tabs, value, onChange, idBase, label }) {
  const refs = useRef([])

  function onKeyDown(event, index) {
    const last = tabs.length - 1
    const moves = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }
    if (!(event.key in moves)) return
    event.preventDefault()
    refs.current[moves[event.key]]?.focus()
    onChange(tabs[moves[event.key]].value)
  }

  return (
    <div role="tablist" aria-label={label} className="tabs">
      {tabs.map((tab, index) => {
        const selected = tab.value === value
        const Icon = tab.icon
        return (
          <button
            key={tab.value}
            ref={(node) => { refs.current[index] = node }}
            id={`${idBase}-tab-${tab.value}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`${idBase}-panel-${tab.value}`}
            tabIndex={selected ? 0 : -1}
            className="tab"
            onClick={() => onChange(tab.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {Icon && <Icon aria-hidden="true" />}
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

export function TabPanel({ idBase, value, active, children }) {
  if (value !== active) return null
  return (
    <div role="tabpanel" id={`${idBase}-panel-${value}`} aria-labelledby={`${idBase}-tab-${value}`}>
      {children}
    </div>
  )
}
