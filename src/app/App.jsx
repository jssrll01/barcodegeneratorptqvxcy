import { DialogProvider } from '../components/ui/Confirm'
import { ErrorBoundary } from '../components/ui/ErrorBoundary'
import { ToastProvider } from '../components/ui/Toast'
import { PwaProvider } from '../features/pwa/PwaContext'
import { SettingsProvider } from '../features/settings/SettingsContext'
import AppShell from './AppShell'
import { RouterProvider } from './Router'

export default function App() {
  return (
    <ErrorBoundary>
      <SettingsProvider>
        <ToastProvider>
          <DialogProvider>
            <PwaProvider>
              <RouterProvider>
                <AppShell />
              </RouterProvider>
            </PwaProvider>
          </DialogProvider>
        </ToastProvider>
      </SettingsProvider>
    </ErrorBoundary>
  )
}
