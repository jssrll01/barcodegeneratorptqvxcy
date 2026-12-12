import { Card } from '../../components/ui/Card'
import { ColorPicker } from '../../components/ui/ColorPicker'
import { Segmented } from '../../components/ui/RadioGroup'
import { Select } from '../../components/ui/Select'
import { Slider } from '../../components/ui/Slider'
import { Toggle } from '../../components/ui/Toggle'
import { FONT_OPTIONS } from '../barcode/options'

const LEVELS = ['L', 'M', 'Q', 'H'].map((level) => ({ value: level, label: level }))
const POSITIONS = [{ value: 'above', label: 'Above' }, { value: 'below', label: 'Below' }]

export function OptionsPanel({ className, format, options, onChange }) {
  const set = (key) => (value) => onChange({ ...options, [key]: value })

  return (
    <Card tone="secondary" title="Style and size" className={className}>
      <div className="stack">
        <div className="two-col">
          <ColorPicker label="Foreground" value={options.foreground} onChange={set('foreground')} />
          <ColorPicker label="Background" value={options.background} onChange={set('background')} />
        </div>
        <Slider label={format.twoD ? 'Module size' : 'Bar width'} min={1} max={8} value={options.barWidth} onChange={set('barWidth')} format={(v) => `${v} px`} />
        {!format.twoD && <Slider label="Height" min={30} max={240} step={5} value={options.height} onChange={set('height')} format={(v) => `${v} px`} />}
        <Slider label="Margin" min={0} max={20} value={options.margin} onChange={set('margin')} format={(v) => `${v} modules`} />
        <Toggle label="Quiet zone" description="Keeps the empty border scanners need around the code." checked={options.quietZone} onChange={set('quietZone')} />
        <Slider label="Export scale" min={1} max={6} value={options.scale} onChange={set('scale')} format={(v) => `${v}x`} hint="Multiplies the size of PNG and JPEG files. SVG stays vector." />
        {format.id === 'qr' && (
          <>
            <Segmented label="Error correction" value={options.eccLevel} onChange={set('eccLevel')} options={LEVELS} />
            <p className="field-hint">Higher levels survive more damage but make the code denser.</p>
          </>
        )}
        {!format.twoD && (
          <>
            <Toggle label="Human-readable text" checked={options.showText} onChange={set('showText')} />
            {options.showText && (
              <>
                <Select label="Text font" value={options.font} onChange={set('font')} options={FONT_OPTIONS} />
                <Segmented label="Text position" value={options.textPosition} onChange={set('textPosition')} options={POSITIONS} />
              </>
            )}
          </>
        )}
      </div>
    </Card>
  )
}
