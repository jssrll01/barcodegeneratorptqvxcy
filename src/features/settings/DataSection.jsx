import { useEffect, useState } from 'react'
import { Download, HardDrive, RotateCcw, Trash2, Upload } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useDialogs } from '../../components/ui/Confirm'
import { FilePicker } from '../../components/ui/FilePicker'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { useToast } from '../../components/ui/Toast'
import { usePwa } from '../pwa/PwaContext'
import { STORAGE_KEYS, clearAllData, exportAllData, getUsage, importAllData, subscribe } from '../../services/storage'
import { downloadText } from '../../utils/download'
import { formatBytes } from '../../utils/format'
import { useSettings } from './SettingsContext'

const IMPORT_ERRORS = {
  invalid: 'This file is not a Barcoder backup.',
  newer: 'This backup comes from a newer version of Barcoder. Update the app first.',
  quota: 'There is not enough storage space to restore this backup.',
  unavailable: 'Storage is not available right now.'
}

export function DataSection() {
  const toast = useToast()
  const dialogs = useDialogs()
  const { reset } = useSettings()
  const { canInstall, installed, promptInstall } = usePwa()
  const [usage, setUsage] = useState(getUsage)

  useEffect(() => {
    const refresh = () => setUsage(getUsage())
    const offs = Object.values(STORAGE_KEYS).map((name) => subscribe(name, refresh))
    return () => offs.forEach((off) => off())
  }, [])

  const backup = () => downloadText(JSON.stringify(exportAllData(), null, 2), `barcoder-backup-${new Date().toISOString().slice(0, 10)}.json`, 'application/json')

  async function restore([file]) {
    let payload
    try {
      payload = JSON.parse(await file.text())
    } catch {
      toast.show({ title: 'Backup not restored', message: IMPORT_ERRORS.invalid, tone: 'error' })
      return
    }
    const ok = await dialogs.confirm({ title: 'Restore this backup?', message: 'Data of the same kind on this device is replaced by the backup.', confirmLabel: 'Restore', tone: 'danger' })
    if (!ok) return
    const result = importAllData(payload)
    if (result.ok) toast.show({ title: 'Backup restored', tone: 'success' })
    else toast.show({ title: 'Backup not restored', message: IMPORT_ERRORS[result.reason] || IMPORT_ERRORS.invalid, tone: 'error' })
  }

  async function wipe() {
    const ok = await dialogs.confirm({ title: 'Clear all data?', message: 'History, saved codes, collections and settings are removed from this device. Download a backup first if you may need them.', confirmLabel: 'Clear everything', tone: 'danger' })
    if (!ok) return
    clearAllData()
    toast.show({ title: 'All data cleared', tone: 'info' })
  }

  async function resetSettings() {
    const ok = await dialogs.confirm({ title: 'Reset settings?', message: 'Appearance, defaults and scanner options return to their starting values. Saved codes are kept.', confirmLabel: 'Reset' })
    if (ok) reset()
  }

  return (
    <Card tone="secondary" title="Data on this device">
      <div className="stack">
        <div className="stack" style={{ gap: 'var(--s-2)' }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="field-label"><HardDrive aria-hidden="true" style={{ display: 'inline', width: '1em', height: '1em', marginRight: 'var(--s-2)' }} />Storage used</span>
            <span className="mono field-hint">{formatBytes(usage.usedBytes)} of {formatBytes(usage.limitBytes)}</span>
          </div>
          <ProgressBar value={usage.ratio} label="Storage used" warn={usage.ratio > 0.8} />
          {usage.ratio > 0.8 && <p className="field-hint">Storage is almost full. Export a backup and delete old history.</p>}
        </div>
        <div className="action-grid">
          <Button icon={Download} onClick={backup}>Download backup</Button>
          <FilePicker label="Restore backup" icon={Upload} accept="application/json,.json" onFiles={restore} />
          <Button icon={RotateCcw} onClick={resetSettings}>Reset settings</Button>
          <Button variant="danger" icon={Trash2} onClick={wipe}>Clear all data</Button>
          {canInstall && <Button className="full" variant="primary" icon={Download} onClick={promptInstall}>Install Barcoder</Button>}
        </div>
        {installed && <p className="field-hint">Barcoder is installed on this device.</p>}
      </div>
    </Card>
  )
}
