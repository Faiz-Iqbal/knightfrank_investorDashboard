import '@fontsource-variable/inter'
import '@fontsource/playfair-display/400.css'
import '@fontsource/playfair-display/500.css'
import { LucideProvider } from 'lucide-react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import './styles/index.css'

// Every icon gets the same fine 1.5 stroke from here, so no icon sets its own.
// Sizes follow one scale in the components: 16px inline, 20px lead icons, 32px emblem.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LucideProvider strokeWidth={1.5}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </LucideProvider>
  </StrictMode>,
)
