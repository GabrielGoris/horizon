import './i18n'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { I18nextProvider } from 'react-i18next'
import { BrowserRouter } from 'react-router-dom'
import { i18n } from './i18n/index.ts'
import './index.css'
import App from './App.tsx'
import { applyTheme, getStoredTheme } from './utils/theme'
import { ToastProvider } from './components/ToastProvider'
import { NativeAuthRedirect } from './components/NativeAuthRedirect'
import { NativeBackNavigation } from './components/NativeBackNavigation'
import { NativePushNavigation } from './components/NativePushNavigation'

applyTheme(getStoredTheme())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nextProvider i18n={i18n}>
      <ToastProvider>
        <BrowserRouter>
          <NativeAuthRedirect />
          <NativeBackNavigation />
          <NativePushNavigation />
          <App />
        </BrowserRouter>
      </ToastProvider>
    </I18nextProvider>
  </StrictMode>,
)
