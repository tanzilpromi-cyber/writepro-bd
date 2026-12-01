import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { StoreProvider } from './store/store'
import { ErrorBoundary } from './components/ErrorBoundary'
import { setupPwa } from './lib/pwa'

setupPwa()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary><StoreProvider><App /></StoreProvider></ErrorBoundary>
  </StrictMode>,
)
