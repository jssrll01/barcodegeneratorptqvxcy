import { CircleAlert } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Select } from '../../components/ui/Select'
import { TextField } from '../../components/ui/TextField'
import { Toggle } from '../../components/ui/Toggle'
import { FORMAT_MAP, FORMAT_OPTIONS } from '../barcode/formats'
import { CONTENT_TYPES, TEMPLATE_FIELDS } from '../barcode/templates'

function TemplateFields({ type, fields, errors, onChange }) {
  return (
    <>
      {TEMPLATE_FIELDS[type].map((def) => {
        const set = (next) => onChange({ ...fields, [def.key]: next })
        if (def.type === 'select') {
          return <Select key={def.key} label={def.label} value={fields[def.key] ?? def.options[0].value} onChange={set} options={def.options} />
        }
        if (def.type === 'toggle') return <Toggle key={def.key} label={def.label} checked={Boolean(fields[def.key])} onChange={set} />
        return (
          <TextField
            key={def.key}
            label={def.label}
            hint={def.hint}
            error={errors[def.key]}
            multiline={def.type === 'textarea'}
            inputMode={def.inputMode}
            value={fields[def.key] || ''}
            onChange={(event) => set(event.target.value)}
          />
        )
      })}
    </>
  )
}

export function ContentEditor({ className, formatId, onFormat, contentType, onContentType, text, onText, fields, onFields, fieldErrors, validation }) {
  const format = FORMAT_MAP[formatId]
  const templated = formatId === 'qr' && contentType !== 'text'

  return (
    <Card tone="primary" title="Content" className={className}>
      <div className="stack">
        <Select label="Format" searchable value={formatId} onChange={onFormat} options={FORMAT_OPTIONS} />
        {formatId === 'qr' && <Select label="Content type" value={contentType} onChange={onContentType} options={CONTENT_TYPES} />}
        {templated ? (
          <>
            <TemplateFields type={contentType} fields={fields} errors={fieldErrors} onChange={onFields} />
            {validation.error && <p className="field-error" role="alert"><CircleAlert aria-hidden="true" />{validation.error}</p>}
          </>
        ) : (
          <TextField
            label="Value"
            mono
            multiline={formatId === 'qr'}
            value={text}
            onChange={(event) => onText(event.target.value)}
            error={validation.error}
            hint={validation.note || format.hint}
          />
        )}
      </div>
    </Card>
  )
}
