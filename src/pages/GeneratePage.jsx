import { useEffect, useMemo, useState } from 'react'
import { Layers } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { Button } from '../components/ui/Button'
import { useRouter } from '../app/Router'
import { clearDraft, peekDraft } from '../features/barcode/draft'
import { FORMAT_MAP, validateValue } from '../features/barcode/formats'
import { defaultOptions } from '../features/barcode/options'
import { buildTemplate } from '../features/barcode/templates'
import { ContentEditor } from '../features/generate/ContentEditor'
import { OptionsPanel } from '../features/generate/OptionsPanel'
import { PreviewPanel } from '../features/generate/PreviewPanel'
import { useSettings } from '../features/settings/SettingsContext'
import { useDebouncedValue } from '../hooks/useDebouncedValue'

export default function GeneratePage() {
  const { settings } = useSettings()
  const router = useRouter()
  const [draft] = useState(peekDraft)
  const [formatId, setFormatId] = useState(draft && FORMAT_MAP[draft.format] ? draft.format : settings.defaultFormat)
  const [contentType, setContentType] = useState('text')
  const [text, setText] = useState(draft ? draft.value : '')
  const [fields, setFields] = useState({})
  const [options, setOptions] = useState(() => ({ ...defaultOptions(settings), ...(draft && draft.options ? draft.options : {}) }))

  useEffect(() => {
    clearDraft()
  }, [])

  const templated = formatId === 'qr' && contentType !== 'text'
  const built = useMemo(() => (templated ? buildTemplate(contentType, fields) : { value: text, errors: {} }), [templated, contentType, fields, text])
  const validation = useMemo(() => validateValue(formatId, built.value), [formatId, built.value])
  const debounced = useDebouncedValue(validation.value || '', 180)
  const hasFieldErrors = Object.keys(built.errors).length > 0
  const ready = !validation.error && !hasFieldErrors && Boolean(validation.value) && debounced === validation.value

  function changeFormat(next) {
    setFormatId(next)
    if (next !== 'qr') setContentType('text')
  }

  const emptyText = validation.error || hasFieldErrors ? 'Fix the highlighted problem to see the code.' : 'Type a value and the code appears here.'

  return (
    <div className="page-inner">
      <PageHeader
        title="Generate"
        description="Pick a format and type a value. The code updates as you type."
        actions={<Button size="sm" icon={Layers} onClick={() => router.navigate('/batch')}>Batch</Button>}
      />
      <div className="gen-layout">
        <ContentEditor
          className="gen-content"
          formatId={formatId}
          onFormat={changeFormat}
          contentType={contentType}
          onContentType={setContentType}
          text={text}
          onText={setText}
          fields={fields}
          onFields={setFields}
          fieldErrors={built.errors}
          validation={validation}
        />
        <PreviewPanel className="gen-preview" formatId={formatId} value={validation.value || ''} ready={ready} options={options} emptyText={emptyText} />
        <OptionsPanel className="gen-options" format={FORMAT_MAP[formatId]} options={options} onChange={setOptions} />
      </div>
    </div>
  )
}
