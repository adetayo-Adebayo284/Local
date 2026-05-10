import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SportProvider } from './context/SportContext'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <StrictMode>
      <SportProvider>
        <App />
      </SportProvider>
    </StrictMode>
  </BrowserRouter>
)
