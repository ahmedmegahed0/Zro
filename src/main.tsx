import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

// CSS is imported in index.html via Google Fonts and in index.css loaded by vite
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
