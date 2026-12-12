import { FileSpreadsheet, Hash, ListChecks, X } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { FilePicker } from '../../components/ui/FilePicker'
import { Select } from '../../components/ui/Select'
import { Stepper } from '../../components/ui/Stepper'
import { TabPanel, Tabs } from '../../components/ui/Tabs'
import { TextField } from '../../components/ui/TextField'
import { Toggle } from '../../components/ui/Toggle'
import { useToast } from '../../components/ui/Toast'
import { FORMAT_OPTIONS } from '../barcode/formats'
import { MAX_BATCH, buildSerials, parseCsv } from './batchData'

const TABS = [
  { value: 'list', label: 'List', icon: ListChecks },
  { value: 'serial', label: 'Serial', icon: Hash }
]

export function BatchInputs({ className, mode, onMode, formatId, onFormat, listText, onListText, csv, onCsv, serial, onSerial, dedupe, onDedupe }) {
  const toast = useToast()
  const setSerial = (key) => (value) => onSerial({ ...serial, [key]: value })
  const columns = csv ? Math.max(...csv.rows.map((row) => row.length)) : 1
  const serialPreview = buildSerials({ ...serial, count: Math.min(serial.count, 2) })
  const lastSerial = buildSerials({ ...serial, start: serial.start + serial.count - 1, count: 1 })[0]

  async function importFile([file]) {
    if (file.size > 2 * 1024 * 1024) {
      toast.show({ title: 'File is too large', message: 'Choose a file under 2 MB.', tone: 'warning' })
      return
    }
    try {
      const rows = parseCsv(await file.text())
      if (rows.length === 0) {
        toast.show({ title: 'The file is empty', message: 'Add at least one value and try again.', tone: 'warning' })
        return
      }
      onCsv({ rows, column: 1, header: false, name: file.name })
    } catch {
      toast.show({ title: 'The file could not be read', message: 'Use a plain text or CSV file.', tone: 'error' })
    }
  }

  return (
    <Card tone="primary" title="Values" className={className}>
      <div className="stack">
        <Select label="Format" searchable value={formatId} onChange={onFormat} options={FORMAT_OPTIONS} />
        <Tabs idBase="batch" label="Input method" tabs={TABS} value={mode} onChange={onMode} />
        <TabPanel idBase="batch" value="list" active={mode}>
          <div className="stack">
            {csv ? (
              <Card tone="flat">
                <div className="stack">
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <span className="row"><FileSpreadsheet aria-hidden="true" /><strong>{csv.name}</strong></span>
                    <Button iconOnly size="sm" variant="ghost" icon={X} label="Remove imported file" onClick={() => onCsv(null)} />
                  </div>
                  <Stepper label="Column" min={1} max={columns} value={Math.min(csv.column, columns)} onChange={(column) => onCsv({ ...csv, column })} hint={`${csv.rows.length} rows, ${columns} columns found.`} />
                  <Toggle label="First row is a header" checked={csv.header} onChange={(header) => onCsv({ ...csv, header })} />
                </div>
              </Card>
            ) : (
              <>
                <TextField label="Values, one per line" mono multiline rows={8} value={listText} onChange={(event) => onListText(event.target.value)} hint={`Up to ${MAX_BATCH} codes per batch. Empty lines are skipped.`} />
                <FilePicker variant="dropzone" label="Or import a CSV file" buttonLabel="Choose file" accept=".csv,.txt,text/csv,text/plain" hint="Each row becomes one code." onFiles={importFile} />
              </>
            )}
          </div>
        </TabPanel>
        <TabPanel idBase="batch" value="serial" active={mode}>
          <div className="stack">
            <div className="two-col">
              <TextField label="Prefix" mono value={serial.prefix} onChange={(event) => setSerial('prefix')(event.target.value)} />
              <TextField label="Suffix" mono value={serial.suffix} onChange={(event) => setSerial('suffix')(event.target.value)} />
            </div>
            <Stepper label="Start number" min={0} max={999999999} value={serial.start} onChange={setSerial('start')} />
            <Stepper label="How many" min={1} max={MAX_BATCH} value={serial.count} onChange={setSerial('count')} />
            <Stepper label="Zero padding" min={0} max={12} value={serial.padding} onChange={setSerial('padding')} hint="Pads the number with leading zeros to this width." />
            <p className="field-hint">From <span className="mono">{serialPreview[0]}</span> to <span className="mono">{lastSerial}</span></p>
          </div>
        </TabPanel>
        <Toggle label="Skip duplicate values" checked={dedupe} onChange={onDedupe} />
      </div>
    </Card>
  )
}
