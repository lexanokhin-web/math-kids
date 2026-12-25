import './utils/storageGuard' // stays first
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/nunito/wght.css'
import '@fontsource/andika/400.css'
import './index.css'
import './styles/ui.css'
import './styles/games.css'
import './styles/world.css'
import './styles/settings.css'
import './styles/wide.css'
import App from './App.tsx'
import { applyComfort } from './utils/comfort'
import { watchForNewVersion } from './utils/freshStart'
import { watchForInstall } from './utils/install'

watchForNewVersion()
watchForInstall()
applyComfort()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
