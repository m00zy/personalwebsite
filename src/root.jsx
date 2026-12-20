import { useLayoutEffect, useRef, useState, useCallback } from 'react'
import { Arrow } from './components/icons'
import { github, linkedin, business } from './links'
import portrait from './assets/maxwell.webp'
import sunset from './assets/piha.webp'
import resume from './assets/Resume.pdf'
import { mountHorizon } from './horizon'

function renderLocation(beach, outgoing = false) {
  return (
    <div className={outgoing ? 'caption outgoing' : 'caption'} aria-hidden={outgoing}>
      <time dateTime={beach ? '2025-03' : '2023-06'}>{beach ? 'March 2025' : 'June 2023'}</time>
      <strong>{beach ? 'Piha Beach' : 'Aoraki / Mount Cook'}</strong>
      <span>{beach ? '36°57′ S  174°28′ E' : '43°35′42″ S  170°08′33″ E'}</span>
    </div>
  )
}

export default function Root() {
  const page = useRef(null)
  const [beach, setBeach] = useState(false)
  const locked = useRef(false)
  const [moving, setMoving] = useState(false)
  const unlock = useCallback(() => {
    locked.current = false
    setMoving(false)
  }, [])
  const toggle = useCallback(() => {
    if (locked.current) return
    locked.current = true
    setMoving(true)
    setBeach((previous) => !previous)
  }, [])
  useLayoutEffect(() => mountHorizon(page.current, toggle, unlock), [toggle, unlock])
  return (
    <main ref={page} className={beach ? 'piha' : ''}>
      <canvas aria-hidden="true"></canvas>
      <canvas id="coast" aria-hidden="true" />
      <div className="copy">
        <h1 aria-label="Maxwell Zhu">
          {Array.from('Maxwell Zhu.', (letter, i) => (
            <span key={i} aria-hidden="true">
              {letter}
            </span>
          ))}
        </h1>
        <p>
          Software engineer <span>/</span> Auckland, New Zealand
        </p>
        <nav className="social" aria-label="Contact and profiles">
          <a target="_blank" rel="noreferrer" href={github}>
            GitHub <Arrow />
          </a>
          <a target="_blank" rel="noreferrer" href={linkedin}>
            LinkedIn <Arrow />
          </a>
          <a href={'mailto:' + business}>
            Email <Arrow />
          </a>
          <a href={resume} target="_blank" rel="noreferrer">
            Résumé <Arrow />
          </a>
        </nav>
      </div>
      <figure>
        <img
          id="photo"
          aria-hidden={beach}
          alt="Maxwell Zhu in front of the snow-covered Southern Alps and glacial lake"
          src={portrait}
        />
        <img
          id="sunset"
          aria-hidden={!beach}
          alt="Maxwell facing the sunset over the dunes at Piha Beach"
          src={sunset}
        />
      </figure>
      <footer>
        <div className="switch">
          <button
            disabled={moving}
            onClick={toggle}
            className="round"
            aria-label="Previous location"
          >
            <svg viewBox="0 0 24 24">
              <path d="M21 12H3m7-7-7 7 7 7" />
            </svg>
          </button>
          <button disabled={moving} onClick={toggle} className="round" aria-label="Next location">
            <svg viewBox="0 0 24 24">
              <path d="M3 12h18m-7-7 7 7-7 7" />
            </svg>
          </button>
          <span className="num">{beach ? '02' : '01'} / 02</span>
        </div>
        <div className="where" aria-live="polite">
          {renderLocation(beach)}
          {moving && renderLocation(!beach, true)}
        </div>
      </footer>
    </main>
  )
}
