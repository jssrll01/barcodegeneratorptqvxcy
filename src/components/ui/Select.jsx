import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, CircleAlert, Search } from 'lucide-react'
import { AnchoredPanel } from './Popover'
import { cx } from '../../utils/cx'

function OptionList({ options, value, onPick, searchable, listId }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(() => Math.max(0, options.findIndex((option) => option.value === value)))
  const listRef = useRef(null)
  const searchRef = useRef(null)

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return options
    return options.filter((option) => option.label.toLowerCase().includes(needle) || String(option.value).toLowerCase().includes(needle))
  }, [options, query])

  useEffect(() => {
    const target = searchable ? searchRef.current : listRef.current
    target?.focus({ preventScroll: true })
  }, [searchable])

  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [active, shown])

  function onKeyDown(event) {
    const last = shown.length - 1
    if (event.key === 'ArrowDown') setActive((index) => Math.min(last, index + 1))
    else if (event.key === 'ArrowUp') setActive((index) => Math.max(0, index - 1))
    else if (event.key === 'Home') setActive(0)
    else if (event.key === 'End') setActive(last)
    else if (event.key === 'Enter' && shown[active]) onPick(shown[active].value)
    else return
    event.preventDefault()
  }

  return (
    <div className="options" onKeyDown={onKeyDown}>
      {searchable && (
        <div className="options-search">
          <Search className="input-icon" aria-hidden="true" />
          <input
            ref={searchRef}
            data-autofocus
            className="input"
            style={{ paddingLeft: 'calc(var(--s-3) * 2 + 1.1em)' }}
            type="search"
            aria-label="Filter options"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActive(0)
            }}
          />
        </div>
      )}
      {shown.length === 0 ? (
        <p className="options-empty">Nothing matches "{query}". Try a shorter search.</p>
      ) : (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="options-list"
          tabIndex={searchable ? -1 : 0}
          data-autofocus={searchable ? undefined : true}
          aria-activedescendant={`${listId}-${active}`}
        >
          {shown.map((option, index) => (
            <li
              key={option.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={option.value === value}
              data-active={index === active}
              className="option"
              onPointerEnter={() => setActive(index)}
              onClick={() => onPick(option.value)}
            >
              <span className="option-text">
                <span>{option.label}</span>
                {option.description && <span className="option-desc">{option.description}</span>}
              </span>
              {option.value === value && <Check aria-hidden="true" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function Select({ label, value, onChange, options, searchable = false, placeholder = 'Select an option', hint, error, disabled }) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef(null)
  const uid = useId()
  const selected = options.find((option) => option.value === value)

  function pick(next) {
    onChange(next)
    setOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <div className="field">
      {label && <span id={`${uid}-label`} className="field-label">{label}</span>}
      <button
        ref={triggerRef}
        type="button"
        className={cx('input', 'select-trigger', error && 'has-error')}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${uid}-list` : undefined}
        aria-labelledby={label ? `${uid}-label` : undefined}
        aria-label={label ? undefined : placeholder}
        aria-invalid={error ? true : undefined}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' && !open) {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        <span className={cx('select-value', !selected && 'is-placeholder')}>{selected ? selected.label : placeholder}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      {open && (
        <AnchoredPanel anchorRef={triggerRef} onClose={() => setOpen(false)} title={label || placeholder}>
          <OptionList options={options} value={value} onPick={pick} searchable={searchable} listId={`${uid}-list`} />
        </AnchoredPanel>
      )}
      {error ? (
        <p className="field-error" role="alert"><CircleAlert aria-hidden="true" />{error}</p>
      ) : (
        hint && <p className="field-hint">{hint}</p>
      )}
    </div>
  )
}
