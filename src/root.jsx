import { useLayoutEffect, useRef, useState, useCallback } from 'react'
import { Arrow } from './components/icons'
import { github, linkedin, business } from './links'
import portrait from './assets/maxwell.webp'
import resume from './assets/Resume.pdf'
import { mountHorizon } from './horizon'

export default function Root() {
  const page = useRef(null)
  const [detailed, setDetailed] = useState(true)
  const toggle = useCallback(() => setDetailed((previous) => !previous), [])
  useLayoutEffect(() => mountHorizon(page.current, detailed, toggle), [detailed, toggle])
  return (
    <main ref={page}>
      <canvas aria-hidden="true"></canvas>
      <header>
        <nav>
          <a href={resume} target="_blank" rel="noreferrer">
            Résumé <Arrow />
          </a>
        </nav>
      </header>
      <div className="copy">
        <h1>
          Maxwell Zhu<span>.</span>
        </h1>
        <p>
          Software engineer <span>/</span> Auckland, New Zealand
        </p>
        <div className="social">
          <a target="_blank" rel="noreferrer" href={github}>
            GitHub <Arrow />
          </a>
          <a target="_blank" rel="noreferrer" href={linkedin}>
            LinkedIn <Arrow />
          </a>
          <a href={'mailto:' + business}>
            Email <Arrow />
          </a>
        </div>
      </div>
      <figure>
        <img
          id="photo"
          alt="Maxwell Zhu in front of the snow-covered Southern Alps and glacial lake"
          src={portrait}
        />
      </figure>
      <footer>
        <div className="switch">
          <button onClick={toggle} className="round" aria-label="Previous variation">
            <svg viewBox="0 0 24 24">
              <path d="M21 12H3m7-7-7 7 7 7" />
            </svg>
          </button>
          <button onClick={toggle} className="round" aria-label="Next variation">
            <svg viewBox="0 0 24 24">
              <path d="M3 12h18m-7-7 7 7-7 7" />
            </svg>
          </button>
          <div className="identity" aria-live="polite">
            <span className="num">04</span>
            <span id="design">{detailed ? 'Detailed horizon' : 'Original horizon'}</span>
          </div>
        </div>
        <div className="where">
          <strong>Aoraki / Mount Cook</strong>
          <span>43°35′42″ S &nbsp; 170°08′33″ E</span>
        </div>
      </footer>
    </main>
  )
}
