import { useMemo, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { FORMAT_MAP, validateValue } from '../features/barcode/formats'
import { defaultOptions } from '../features/barcode/options'
import { MAX_BATCH, buildSerials } from '../features/batch/batchData'
import { BatchInputs } from '../features/batch/BatchInputs'
import { BatchOutput } from '../features/batch/BatchOutput'
import { OptionsPanel } from '../features/generate/OptionsPanel'
import { useSettings } from '../features/settings/SettingsContext'
import { useDebouncedValue } from '../hooks/useDebouncedValue'

function analyze(formatId, rawValues, dedupe) {
  const seen = new Set()
  const valid = []
  const problems = []
  let skipped = 0
  rawValues.forEach((raw, index) => {
    if (!raw.trim()) return
    const result = validateValue(formatId, raw)
    if (result.error) {
      problems.push({ line: index + 1, message: result.error })
      return
    }
    if (dedupe) {
      if (seen.has(result.value)) {
        skipped += 1
        return
      }
      seen.add(result.value)
    }
    valid.push(result.value)
  })
  return { valid: valid.slice(0, MAX_BATCH), problems, skipped, truncated: valid.length > MAX_BATCH }
}

export default function BatchPage() {
  const { settings } = useSettings()
  const [mode, setMode] = useState('list')
  const [formatId, setFormatId] = useState(settings.defaultFormat)
  const [listText, setListText] = useState('')
  const [csv, setCsv] = useState(null)
  const [serial, setSerial] = useState({ prefix: 'SN-', suffix: '', start: 1, count: 20, padding: 4 })
  const [dedupe, setDedupe] = useState(true)
  const [options, setOptions] = useState(() => defaultOptions(settings))
  const debouncedText = useDebouncedValue(listText, 250)

  const rawValues = useMemo(() => {
    if (mode === 'serial') return buildSerials(serial)
    if (csv) return csv.rows.slice(csv.header ? 1 : 0).map((row) => String(row[Math.min(csv.column, row.length) - 1] ?? '').trim())
    return debouncedText.split(/\r?\n/)
  }, [mode, serial, csv, debouncedText])

  const analysis = useMemo(() => analyze(formatId, rawValues, dedupe), [formatId, rawValues, dedupe])

  return (
    <div className="page-inner">
      <PageHeader title="Batch generator" description="Make many codes at once from a list, a CSV file or a numbered series." backTo="/generate" />
      <div className="split">
        <div className="stack">
          <BatchInputs
            mode={mode}
            onMode={setMode}
            formatId={formatId}
            onFormat={setFormatId}
            listText={listText}
            onListText={setListText}
            csv={csv}
            onCsv={setCsv}
            serial={serial}
            onSerial={setSerial}
            dedupe={dedupe}
            onDedupe={setDedupe}
          />
          <OptionsPanel format={FORMAT_MAP[formatId]} options={options} onChange={setOptions} />
        </div>
        <div className="sticky">
          <BatchOutput formatId={formatId} options={options} analysis={analysis} />
        </div>
      </div>
    </div>
  )
}
