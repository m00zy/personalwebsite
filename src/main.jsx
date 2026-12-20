import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Root from './root'
import './horizon.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
