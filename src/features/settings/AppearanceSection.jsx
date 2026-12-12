import { Monitor, Moon, Sun } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Segmented } from '../../components/ui/RadioGroup'
import { PALETTES } from '../../services/palettes'
import { useSettings } from './SettingsContext'

export function AppearanceSection() {
  const { settings, update } = useSettings()
  const set = (key) => (value) => update({ [key]: value })

  return (
    <Card tone="primary" title="Appearance">
      <div className="stack">
        <Segmented label="Theme" value={settings.theme} onChange={set('theme')} options={[{ value: 'light', label: 'Light', icon: Sun }, { value: 'dark', label: 'Dark', icon: Moon }, { value: 'system', label: 'System', icon: Monitor }]} />
        <div className="field">
          <span className="field-label" id="palette-label">Color palette</span>
          <div className="palette-grid" role="radiogroup" aria-labelledby="palette-label">
            {PALETTES.map((palette) => (
              <button key={palette.id} type="button" role="radio" aria-checked={settings.palette === palette.id} className="palette" onClick={() => update({ palette: palette.id })}>
                <span className="palette-swatch" aria-hidden="true">
                  <span style={{ background: palette.primary }} />
                  <span style={{ background: palette.secondary }} />
                  <span style={{ background: palette.neutral }} />
                </span>
                <strong>{palette.name}</strong>
                <span className="field-hint">{palette.description}</span>
              </button>
            ))}
          </div>
        </div>
        <Segmented label="Accent intensity" value={settings.accentIntensity} onChange={set('accentIntensity')} options={[{ value: 'soft', label: 'Soft' }, { value: 'standard', label: 'Standard' }, { value: 'vivid', label: 'Vivid' }]} />
        <Segmented label="Text size" value={settings.textSize} onChange={set('textSize')} options={[{ value: 'small', label: 'Small' }, { value: 'default', label: 'Default' }, { value: 'large', label: 'Large' }, { value: 'xlarge', label: 'Extra large' }]} />
        <Segmented label="Density" value={settings.density} onChange={set('density')} options={[{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }]} />
        <Segmented label="Corner style" value={settings.corners} onChange={set('corners')} options={[{ value: 'sharp', label: 'Sharp' }, { value: 'default', label: 'Default' }, { value: 'round', label: 'Round' }]} />
        <Segmented label="Animation level" value={settings.animation} onChange={set('animation')} options={[{ value: 'full', label: 'Full' }, { value: 'subtle', label: 'Subtle' }]} />
        <Segmented label="Reduced motion" value={settings.motion} onChange={set('motion')} options={[{ value: 'off', label: 'Off' }, { value: 'system', label: 'System' }, { value: 'on', label: 'On' }]} />
        <p className="field-hint">System follows your device setting. On replaces movement with simple fades.</p>
      </div>
    </Card>
  )
}
