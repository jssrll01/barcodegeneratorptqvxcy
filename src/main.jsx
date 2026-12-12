import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/outfit'
import '@fontsource-variable/jetbrains-mono'
import './styles/tokens.css'
import './styles/base.css'
import './styles/motion.css'
import './styles/ui.css'
import './styles/layout.css'
import './styles/features.css'
import './styles/print.css'
import App from './app/App'
import { installAppBehavior } from './utils/appBehavior'
import { migrateStorage } from './services/storage'

migrateStorage()
installAppBehavior()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
