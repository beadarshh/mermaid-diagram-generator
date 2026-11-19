import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ContentProtectionProvider,
  ContentProtection,
} from '@beadarshh/react-content-protection'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ContentProtectionProvider
      config={{
        allowCopy: false,
        allowPrint: false,
        allowDevTools: false,
        allowShortcuts: false,
        allowAutomatedBrowsers: false,
        debuggerDetection: true,
        enableInDevelopment: true,
      }}
    >
      <ContentProtection>
        <App />
      </ContentProtection>
    </ContentProtectionProvider>
  </StrictMode>,
)
