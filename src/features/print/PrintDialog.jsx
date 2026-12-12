import { useState } from 'react'
import { Printer } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Dialog'
import { Select } from '../../components/ui/Select'
import { Stepper } from '../../components/ui/Stepper'
import { useToast } from '../../components/ui/Toast'
import { Toggle } from '../../components/ui/Toggle'
import { describeRenderError, renderToDataUrl } from '../barcode/render'
import { SHEETS } from './sheets'
import { usePrint } from './PrintSheet'

const SHEET_OPTIONS = SHEETS.map((sheet) => ({ value: sheet.id, label: sheet.name, description: `${sheet.cols * sheet.rows} per page` }))

export function PrintDialog({ open, onClose, items, defaultSheet = 'single' }) {
  const toast = useToast()
  const [startPrint, printNode] = usePrint()
  const [sheetId, setSheetId] = useState(defaultSheet)
  const [copies, setCopies] = useState(1)
  const [caption, setCaption] = useState(false)
  const [busy, setBusy] = useState(false)
  const sheet = SHEETS.find((entry) => entry.id === sheetId)
  const single = items.length === 1

  async function run() {
    setBusy(true)
    try {
      const rendered = []
      for (const item of items) {
        rendered.push({ src: await renderToDataUrl(item.format, item.value, item.options, 2), caption: item.value })
        if (rendered.length % 8 === 0) await new Promise((resolve) => setTimeout(resolve))
      }
      const list = single && sheet.id !== 'single' ? Array.from({ length: copies }, () => rendered[0]) : rendered
      onClose()
      startPrint({ sheet, items: list, caption })
    } catch (error) {
      toast.show({ title: 'Printing could not start', message: describeRenderError(error), tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Print"
        description="Uses the layout below. Set the printer scale to 100 percent so label sizes stay exact."
        footer={
          <>
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button variant="primary" icon={Printer} loading={busy} onClick={run}>Print</Button>
          </>
        }
      >
        <div className="stack">
          <Select label="Layout" value={sheetId} onChange={setSheetId} options={SHEET_OPTIONS} />
          {single && sheet.id !== 'single' && (
            <Stepper label="Copies" value={copies} min={1} max={500} onChange={setCopies} hint="Repeats the code to fill labels." />
          )}
          <Toggle label="Print the value under each code" checked={caption} onChange={setCaption} />
        </div>
      </Modal>
      {printNode}
    </>
  )
}
