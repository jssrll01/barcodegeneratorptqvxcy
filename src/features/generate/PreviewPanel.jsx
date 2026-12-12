import { useCallback, useEffect, useMemo, useState } from 'react'
import { Barcode, Check, CircleAlert, CircleCheck, Copy, Download, Printer, Save, Share2, TriangleAlert } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useDialogs } from '../../components/ui/Confirm'
import { Segmented } from '../../components/ui/RadioGroup'
import { Skeleton } from '../../components/ui/Skeleton'
import { useToast } from '../../components/ui/Toast'
import { useRouter } from '../../app/Router'
import { useStoredState } from '../../hooks/useStoredState'
import { STORAGE_KEYS } from '../../services/storage'
import { EMPTY_LIST, appendHistory, makeLibraryItem } from '../../services/records'
import { copyImage, downloadBlob, fileName, shareCode } from '../../utils/download'
import { BarcodeCanvas } from '../barcode/BarcodeCanvas'
import { EXPORT_TYPES, EXTENSIONS } from '../barcode/options'
import { checkReadability } from '../barcode/readability'
import { describeRenderError, exportBlob } from '../barcode/render'
import { PrintDialog } from '../print/PrintDialog'
import { useSettings } from '../settings/SettingsContext'

const NOTE_ICONS = { ok: CircleCheck, warning: TriangleAlert, error: CircleAlert }

export function PreviewPanel({ className, formatId, value, ready, options, emptyText }) {
  const { settings } = useSettings()
  const toast = useToast()
  const dialogs = useDialogs()
  const router = useRouter()
  const [, setLibrary] = useStoredState(STORAGE_KEYS.library, EMPTY_LIST)
  const [type, setType] = useState(settings.defaultExport)
  const [painted, setPainted] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [printOpen, setPrintOpen] = useState(false)
  const [busy, setBusy] = useState('')
  const canShare = typeof navigator.share === 'function'
  const canExport = ready && painted && !error

  const notes = useMemo(() => (value ? checkReadability(formatId, options, value) : []), [formatId, options, value])
  const printItems = useMemo(() => [{ format: formatId, value, options }], [formatId, value, options])

  useEffect(() => {
    setPainted(false)
    setError('')
  }, [formatId])

  const onStatus = useCallback((status) => {
    if (status.ok) {
      setPainted(true)
      setError('')
    } else {
      setError(status.message)
    }
  }, [])

  async function run(kind, task) {
    setBusy(kind)
    try {
      await task()
    } catch (caught) {
      if (!caught || caught.name !== 'AbortError') toast.show({ title: 'That did not work', message: describeRenderError(caught), tone: 'error' })
    } finally {
      setBusy('')
    }
  }

  const record = () => appendHistory({ source: 'generate', format: formatId, value }, settings.historyLimit)

  const download = () =>
    run('download', async () => {
      downloadBlob(await exportBlob(formatId, value, options, type, options.scale), fileName(formatId, value, EXTENSIONS[type]))
      record()
    })

  const copy = () =>
    run('copy', async () => {
      const blob = await exportBlob(formatId, value, options, 'png', options.scale)
      if (!(await copyImage(blob))) throw new Error('This browser does not allow copying images here. Use Download instead.')
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
      record()
    })

  const share = () =>
    run('share', async () => {
      const blob = await exportBlob(formatId, value, options, 'png', options.scale)
      await shareCode({ blob, name: fileName(formatId, value, 'png'), title: 'Barcoder code', text: value })
      record()
    })

  async function save() {
    const label = await dialogs.prompt({ title: 'Save to library', message: 'A label helps you find this code later.', inputLabel: 'Label (optional)', confirmLabel: 'Save' })
    if (label === null) return
    setLibrary((list) => [makeLibraryItem({ format: formatId, value, label: label.trim(), options }), ...list])
    toast.show({ title: 'Saved to library', tone: 'success', action: { label: 'Open', onAction: () => router.navigate('/library', { replace: true }) } })
  }

  return (
    <Card tone="primary" title="Preview" className={className}>
      <div className="stack">
        <div className="preview-stage" aria-live="polite">
          {ready ? (
            <>
              {!painted && !error && <Skeleton width="14rem" height="9rem" radius="var(--r-m)" />}
              <div style={{ display: painted && !error ? 'block' : 'none' }}>
                <BarcodeCanvas key={formatId} format={formatId} value={value} options={options} className="bar-draw" onStatus={onStatus} />
              </div>
              {error && <p className="field-error" role="alert"><CircleAlert aria-hidden="true" />{error}</p>}
            </>
          ) : (
            <div className="preview-empty">
              <Barcode aria-hidden="true" />
              <span>{emptyText}</span>
            </div>
          )}
        </div>

        <Segmented label="Download as" value={type} onChange={setType} options={EXPORT_TYPES} />
        <div className="action-grid">
          <Button className="full" variant="primary" icon={Download} loading={busy === 'download'} disabled={!canExport} onClick={download}>Download</Button>
          <Button icon={Copy} success={copied} loading={busy === 'copy'} disabled={!canExport} onClick={copy}>{copied ? 'Copied' : 'Copy image'}</Button>
          <Button icon={Printer} disabled={!canExport} onClick={() => setPrintOpen(true)}>Print</Button>
          {canShare && <Button icon={Share2} loading={busy === 'share'} disabled={!canExport} onClick={share}>Share</Button>}
          <Button className={canShare ? undefined : 'full'} icon={Save} disabled={!canExport} onClick={save}>Save to library</Button>
        </div>

        {notes.length > 0 && (
          <ul className="checks" aria-label="Readability check">
            {notes.map((note) => {
              const Icon = NOTE_ICONS[note.level]
              return <li key={note.text} className={`check-line is-${note.level}`}><Icon aria-hidden="true" /><span>{note.text}</span></li>
            })}
          </ul>
        )}
      </div>
      <PrintDialog open={printOpen} onClose={() => setPrintOpen(false)} items={printItems} />
    </Card>
  )
}
