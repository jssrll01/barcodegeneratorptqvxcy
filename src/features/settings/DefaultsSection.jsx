import { Card } from '../../components/ui/Card'
import { ColorPicker } from '../../components/ui/ColorPicker'
import { Segmented } from '../../components/ui/RadioGroup'
import { Select } from '../../components/ui/Select'
import { Slider } from '../../components/ui/Slider'
import { Stepper } from '../../components/ui/Stepper'
import { Toggle } from '../../components/ui/Toggle'
import { FORMAT_OPTIONS } from '../barcode/formats'
import { EXPORT_TYPES } from '../barcode/options'
import { useSettings } from './SettingsContext'

const LIMITS = [100, 250, 500, 1000, 2000].map((value) => ({ value, label: `${value} entries` }))
const LANGUAGES = [{ value: 'en', label: 'English' }]

export function DefaultsSection() {
  const { settings, update } = useSettings()
  const set = (key) => (value) => update({ [key]: value })

  return (
    <>
      <Card tone="secondary" title="Generator defaults">
        <div className="stack">
          <Select label="Default format" searchable value={settings.defaultFormat} onChange={set('defaultFormat')} options={FORMAT_OPTIONS} />
          <div className="two-col">
            <ColorPicker label="Foreground" value={settings.defaultForeground} onChange={set('defaultForeground')} />
            <ColorPicker label="Background" value={settings.defaultBackground} onChange={set('defaultBackground')} />
          </div>
          <Stepper label="Bar width" min={1} max={8} value={settings.defaultBarWidth} onChange={set('defaultBarWidth')} suffix="px" />
          <Slider label="Height" min={30} max={240} step={5} value={settings.defaultHeight} onChange={set('defaultHeight')} format={(v) => `${v} px`} />
          <Segmented label="Default export" value={settings.defaultExport} onChange={set('defaultExport')} options={EXPORT_TYPES} />
          <p className="field-hint">New sessions of Generate and Batch start with these values.</p>
        </div>
      </Card>

      <Card tone="secondary" title="Scanner">
        <div className="stack">
          <Segmented label="Preferred camera" value={settings.cameraFacing} onChange={(value) => update({ cameraFacing: value, cameraDeviceId: '' })} options={[{ value: 'environment', label: 'Rear' }, { value: 'user', label: 'Front' }]} />
          <Segmented label="Scan mode" value={settings.scanMode} onChange={set('scanMode')} options={[{ value: 'continuous', label: 'Continuous' }, { value: 'single', label: 'Single' }]} />
          <Slider label="Duplicate cooldown" min={500} max={5000} step={250} value={settings.scanCooldown} onChange={set('scanCooldown')} format={(v) => `${(v / 1000).toFixed(2)} s`} hint="The same code is ignored for this long after a scan." />
          <Toggle label="Save scans to history" checked={settings.saveScansToHistory} onChange={set('saveScansToHistory')} />
          <Toggle label="Beep on scan" checked={settings.sound} onChange={set('sound')} />
          <Toggle label="Vibrate on scan" description="Only on devices that support it." checked={settings.haptics} onChange={set('haptics')} />
        </div>
      </Card>

      <Card tone="secondary" title="History and language">
        <div className="stack">
          <Select label="History limit" value={settings.historyLimit} onChange={set('historyLimit')} options={LIMITS} hint="Older entries are dropped once the limit is reached." />
          <Select label="Language" value={settings.language} onChange={set('language')} options={LANGUAGES} hint="The language setting is stored. English is the only translation included." />
        </div>
      </Card>
    </>
  )
}
