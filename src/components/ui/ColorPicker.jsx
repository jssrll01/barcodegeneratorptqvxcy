import { useId, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { AnchoredPanel } from './Popover'
import { hexToRgb, hsvToRgb, normalizeHex, rgbToHex, rgbToHsv } from '../../utils/color'

const SWATCHES = [
  '#10201d', '#000000', '#ffffff', '#b91c1c', '#c2410c', '#a16207', '#15803d', '#0f766e',
  '#0e7490', '#1d4ed8', '#6d28d9', '#be185d', '#475569', '#94a3b8', '#fde68a', '#bbf7d0'
]

const clamp01 = (value) => Math.min(1, Math.max(0, value))

function Picker({ value, onChange }) {
  const [hsv, setHsv] = useState(() => rgbToHsv(hexToRgb(value) || { r: 0, g: 0, b: 0 }))
  const [hex, setHex] = useState(value)
  const areaRef = useRef(null)

  function apply(next) {
    setHsv(next)
    const nextHex = rgbToHex(hsvToRgb(next))
    setHex(nextHex)
    onChange(nextHex)
  }

  function pickFromPointer(event) {
    const rect = areaRef.current.getBoundingClientRect()
    apply({ ...hsv, s: clamp01((event.clientX - rect.left) / rect.width), v: 1 - clamp01((event.clientY - rect.top) / rect.height) })
  }

  function applyHex(text) {
    setHex(text)
    const normalized = normalizeHex(text)
    if (normalized) {
      setHsv(rgbToHsv(hexToRgb(normalized)))
      onChange(normalized)
    }
  }

  return (
    <div className="cp" style={{ '--cp-hue': hsv.h }}>
      <div
        ref={areaRef}
        className="cp-area"
        role="presentation"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          pickFromPointer(event)
        }}
        onPointerMove={(event) => event.buttons && pickFromPointer(event)}
      >
        <span className="cp-knob" style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }} />
      </div>
      <input
        className="range cp-hue"
        type="range"
        min="0"
        max="360"
        aria-label="Hue"
        value={Math.round(hsv.h)}
        onChange={(event) => apply({ ...hsv, h: Number(event.target.value) })}
      />
      <input
        className="input mono"
        aria-label="Hex color"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={7}
        value={hex}
        onChange={(event) => applyHex(event.target.value)}
      />
      <div className="cp-swatches">
        {SWATCHES.map((swatch) => (
          <button key={swatch} type="button" className="cp-swatch" style={{ background: swatch }} aria-label={`Use ${swatch}`} onClick={() => applyHex(swatch)} />
        ))}
      </div>
    </div>
  )
}

export function ColorPicker({ label, value, onChange }) {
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
        <span className="color-trigger">
          <span className="color-chip" style={{ background: value }} />
          <span className="mono">{value}</span>
        </span>
        <ChevronDown aria-hidden="true" />
      </button>
      {open && (
        <AnchoredPanel anchorRef={triggerRef} onClose={() => setOpen(false)} title={label || 'Choose color'}>
          <Picker value={value} onChange={onChange} />
        </AnchoredPanel>
      )}
    </div>
  )
}
