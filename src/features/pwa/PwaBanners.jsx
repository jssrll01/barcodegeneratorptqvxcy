import { Download, RefreshCw, X } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { useSettings } from '../settings/SettingsContext'
import { usePwa } from './PwaContext'

export function PwaBanners() {
  const { canInstall, promptInstall, updateReady, applyUpdate, dismissUpdate } = usePwa()
  const { settings, update } = useSettings()
  const showInstall = canInstall && settings.onboardingDone && !settings.installDismissed

  if (!showInstall && !updateReady) return null

  return (
    <div className="banner-dock">
      {updateReady && (
        <div className="banner" role="status">
          <RefreshCw aria-hidden="true" />
          <div className="banner-text">
            <strong>Update available</strong>
            <span>Reload to use the latest version. Your data is kept.</span>
          </div>
          <Button size="sm" variant="primary" onClick={applyUpdate}>Reload</Button>
          <Button iconOnly size="sm" variant="ghost" icon={X} label="Dismiss update notice" onClick={dismissUpdate} />
        </div>
      )}
      {showInstall && (
        <div className="banner" role="status">
          <Download aria-hidden="true" />
          <div className="banner-text">
            <strong>Install Barcoder</strong>
            <span>Add it to your home screen to open it like any other app.</span>
          </div>
          <Button size="sm" variant="primary" onClick={promptInstall}>Install</Button>
          <Button iconOnly size="sm" variant="ghost" icon={X} label="Dismiss install notice" onClick={() => update({ installDismissed: true })} />
        </div>
      )}
    </div>
  )
}
