import { useMemo, useRef, useState } from 'react'
import { Archive, CircleAlert, CircleCheck, FileSpreadsheet, Printer, Square } from 'lucide-react'
import { AnimatedNumber } from '../../components/ui/AnimatedNumber'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { Segmented } from '../../components/ui/RadioGroup'
import { useToast } from '../../components/ui/Toast'
import { downloadBlob, downloadText, slugify } from '../../utils/download'
import { toCsv } from '../../utils/format'
import { BarcodeCanvas } from '../barcode/BarcodeCanvas'
import { EXPORT_TYPES, EXTENSIONS } from '../barcode/options'
import { describeRenderError, exportBlob } from '../barcode/render'
import { PrintDialog } from '../print/PrintDialog'

const STEP = 12
const pause = () => new Promise((resolve) => setTimeout(resolve))

export function BatchOutput({ className, formatId, options, analysis }) {
  const toast = useToast()
  const [type, setType] = useState('png')
  const [visible, setVisible] = useState(STEP)
  const [progress, setProgress] = useState(null)
  const [printOpen, setPrintOpen] = useState(false)
  const cancelled = useRef(false)
  const { valid, problems, skipped, truncated } = analysis
  const printItems = useMemo(() => valid.map((value) => ({ format: formatId, value, options })), [valid, formatId, options])
  const exporting = progress !== null

  async function exportZip() {
    cancelled.current = false
    setProgress({ done: 0, total: valid.length })
    try {
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()
      const pad = String(valid.length).length
      for (let index = 0; index < valid.length; index += 1) {
        if (cancelled.current) break
        const blob = await exportBlob(formatId, valid[index], options, type, options.scale)
        zip.file(`${String(index + 1).padStart(pad, '0')}-${slugify(valid[index])}.${EXTENSIONS[type]}`, blob)
        setProgress({ done: index + 1, total: valid.length })
        if (index % 5 === 4) await pause()
      }
      if (cancelled.current) {
        toast.show({ title: 'Export stopped', message: 'No file was created.', tone: 'info' })
        return
      }
      zip.file('values.csv', toCsv(['number', 'value'], valid.map((value, index) => [index + 1, value])))
      downloadBlob(await zip.generateAsync({ type: 'blob' }), `barcoder-${formatId}-batch.zip`)
    } catch (error) {
      toast.show({ title: 'The ZIP could not be created', message: describeRenderError(error), tone: 'error' })
    } finally {
      setProgress(null)
    }
  }

  const exportList = () => downloadText(toCsv(['number', 'value'], valid.map((value, index) => [index + 1, value])), `barcoder-${formatId}-values.csv`, 'text/csv')

  return (
    <Card tone="primary" title="Batch" className={className}>
      <div className="stack">
        <ul className="checks" aria-live="polite">
          <li className={`check-line ${valid.length ? 'is-ok' : ''}`}>
            <CircleCheck aria-hidden="true" />
            <span><AnimatedNumber value={valid.length} /> ready{skipped > 0 ? `, ${skipped} duplicates skipped` : ''}{truncated ? ', list cut at the batch limit' : ''}</span>
          </li>
          {problems.slice(0, 5).map((problem) => (
            <li key={problem.line} className="check-line is-error">
              <CircleAlert aria-hidden="true" />
              <span>Line {problem.line}: {problem.message}</span>
            </li>
          ))}
          {problems.length > 5 && <li className="check-line">{problems.length - 5} more lines have problems.</li>}
        </ul>

        {valid.length === 0 ? (
          <p className="field-hint">Add values on the left. Valid codes are previewed here.</p>
        ) : (
          <>
            <div className="grid-cards">
              {valid.slice(0, visible).map((value, index) => (
                <div key={`${index}-${value}`} className="thumb">
                  <div className="thumb-art"><BarcodeCanvas format={formatId} value={value} options={options} /></div>
                  <span className="thumb-label">{value}</span>
                </div>
              ))}
            </div>
            {visible < valid.length && <Button onClick={() => setVisible(visible + STEP)}>Show more previews</Button>}

            <Segmented label="Image type for ZIP" value={type} onChange={setType} options={EXPORT_TYPES} />
            {exporting ? (
              <div className="stack">
                <ProgressBar value={progress.done / progress.total} label="ZIP export progress" />
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <span className="field-hint"><AnimatedNumber value={progress.done} /> of {progress.total} images</span>
                  <Button size="sm" icon={Square} onClick={() => { cancelled.current = true }}>Stop</Button>
                </div>
              </div>
            ) : (
              <div className="action-grid">
                <Button className="full" variant="primary" icon={Archive} onClick={exportZip}>Download ZIP</Button>
                <Button icon={Printer} onClick={() => setPrintOpen(true)}>Print sheet</Button>
                <Button icon={FileSpreadsheet} onClick={exportList}>Values CSV</Button>
              </div>
            )}
          </>
        )}
      </div>
      <PrintDialog open={printOpen} onClose={() => setPrintOpen(false)} items={printItems} defaultSheet="avery5160" />
    </Card>
  )
}
