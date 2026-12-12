import { useState } from 'react'
import { HardDrive, Palette, QrCode, ScanLine } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Dialog'
import { cx } from '../../utils/cx'
import { useSettings } from '../settings/SettingsContext'

const STEPS = [
  { icon: ScanLine, title: 'Scan with the camera', text: 'Point the camera at a barcode or QR code. Decoding runs on this device, so it works without a connection.' },
  { icon: QrCode, title: 'Generate and export', text: 'Pick a format, type a value and the code updates as you type. Export as PNG, SVG or JPEG, or print a sheet of labels.' },
  { icon: HardDrive, title: 'Everything stays here', text: 'History, saved codes and settings are stored on this device only. There are no accounts. Use backup in Settings to move your data.' },
  { icon: Palette, title: 'Make it yours', text: 'Choose a color palette, theme, text size and motion level in Settings whenever you like.' }
]

export function Onboarding() {
  const { settings, update } = useSettings()
  const [step, setStep] = useState(0)
  const finish = () => update({ onboardingDone: true })
  const { icon: Icon, title, text } = STEPS[step]
  const last = step === STEPS.length - 1

  return (
    <Modal
      open={!settings.onboardingDone}
      onClose={finish}
      size="sm"
      title="Welcome to Barcoder"
      footer={
        <>
          {!last && <Button variant="ghost" onClick={finish}>Skip</Button>}
          {step > 0 && <Button onClick={() => setStep(step - 1)}>Back</Button>}
          <Button variant="primary" data-autofocus onClick={last ? finish : () => setStep(step + 1)}>
            {last ? 'Get started' : 'Next'}
          </Button>
        </>
      }
    >
      <div className="onboard" aria-live="polite">
        <div className="empty-icon"><Icon aria-hidden="true" /></div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      <div className="steps" aria-hidden="true">
        {STEPS.map((item, index) => <span key={item.title} className={cx('step-dot', index === step && 'is-active')} />)}
      </div>
    </Modal>
  )
}
