import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Root from './root'
import './index.css'

// Keep bookmarks from the original multi-page portfolio working.
const legacyPages = { '/about': '#background', '/projects': '#projects' }
const section = legacyPages[location.pathname.replace(/\/$/, '')]
if (section) history.replaceState(null, '', '/' + location.search + section)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
