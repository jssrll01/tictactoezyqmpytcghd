import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/space-grotesk/latin-700.css'
import './theme.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import { load } from './lib/storage.js'
import { guard } from './lib/guard.js'

guard()

document.documentElement.dataset.accent = load('settings', { accent: 'violet' }).accent

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
)
