import { Info, Keyboard } from 'lucide-react'
import { useRouter } from '../app/Router'
import { PageHeader } from '../components/PageHeader'
import { Button } from '../components/ui/Button'
import { AppearanceSection } from '../features/settings/AppearanceSection'
import { DataSection } from '../features/settings/DataSection'
import { DefaultsSection } from '../features/settings/DefaultsSection'
import { emitAppEvent } from '../utils/appEvents'

export default function SettingsPage() {
  const router = useRouter()
  return (
    <div className="page-inner">
      <PageHeader
        title="Settings"
        description="Changes apply immediately and stay on this device."
        actions={
          <>
            <Button size="sm" icon={Keyboard} onClick={() => emitAppEvent('shortcuts:open')}>Shortcuts</Button>
            <Button size="sm" icon={Info} onClick={() => router.navigate('/about')}>About</Button>
          </>
        }
      />
      <AppearanceSection />
      <DefaultsSection />
      <DataSection />
    </div>
  )
}
