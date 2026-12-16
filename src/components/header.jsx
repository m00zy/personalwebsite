import { useEffect, useRef, useState } from 'react'
import resume from '../assets/Resume.pdf'
import { Arrow } from './icons'

export default function Header() {
  const [open, setOpen] = useState(false)
  const header = useRef(null)

  useEffect(() => {
    if (!open) return
    const dismiss = event => {
      if (!header.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  return (
    <header ref={header} onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        document.getElementById('menu-toggle').focus()
      }
    }} onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}>
      <a className="brand" href="#top" aria-label="Maxwell Zhu home" onClick={() => setOpen(false)}>
        <img src="/mz.svg" width="52" height="26" alt="" />
      </a>
      <button id="menu-toggle" aria-expanded={open} aria-controls="navigation"
        aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)}>
        <span /><span />
      </button>
      <nav id="navigation" className={open ? 'open' : ''} aria-label="Main" onClick={() => setOpen(false)}>
        <a href="#projects">Projects</a>
        <a href="#background">Background</a>
        <a href="#contact">Contact</a>
      </nav>
      <a className="resume" onClick={() => setOpen(false)} href={resume} target="_blank" rel="noreferrer">Résumé <Arrow /></a>
    </header>
  )
}
