import { FionaNote } from './fiona'
import { useLayoutEffect, useRef, useState, useCallback } from 'react'
import { Arrow } from './icons'
import { github, linkedin, business } from '../links'
import { scenes } from '../scenes/locations'
import resume from '../assets/Resume.pdf'
import { mountHorizon } from '../scenes/horizon'

function renderLocation(scene, outgoing = false) {
  return (
    <div className={outgoing ? 'caption outgoing' : 'caption'} aria-hidden={outgoing}>
      <time dateTime={scene.date}>{scene.month}</time>
      <strong>{scene.name}</strong>
      <span>{scene.coords}</span>
    </div>
  )
}

export default function Root() {
  const page = useRef(null)
  const [{ index, previous }, setScene] = useState({ index: 0, previous: 0 })
  const locked = useRef(false)
  const [moving, setMoving] = useState(false)
  const unlock = useCallback(() => {
    locked.current = false
    setMoving(false)
  }, [])
  const navigate = useCallback((step) => {
    if (locked.current) return
    locked.current = true
    setMoving(true)
    setScene(({ index }) => ({
      previous: index,
      index: (index + step + scenes.length) % scenes.length,
    }))
  }, [])
  useLayoutEffect(() => mountHorizon(page.current, navigate, unlock), [navigate, unlock])
  return (
    <main ref={page} className={scenes[index].id} data-index={index}>
      {scenes.map(({ id, canvasId }) => (
        <canvas key={id} id={canvasId} aria-hidden="true" />
      ))}
      <div className="copy">
        <h1 aria-label="Maxwell Zhu">
          {Array.from('Maxwell Zhu.', (letter, i) => (
            <span key={i} aria-hidden="true">
              {letter}
            </span>
          ))}
        </h1>
        <p>
          Full-Stack Software Engineer <span>/</span> Auckland, New Zealand
        </p>
        <nav className="social" aria-label="Contact and profiles">
          <a href={resume} target="_blank" rel="noreferrer">
            Résumé <Arrow />
          </a>
          <a target="_blank" rel="noreferrer" href={linkedin}>
            LinkedIn <Arrow />
          </a>
          <a target="_blank" rel="noreferrer" href={github}>
            GitHub <Arrow />
          </a>
          <a href={'mailto:' + business}>
            Email <Arrow />
          </a>
          <a target="_blank" rel="noreferrer" href="https://researchspace.auckland.ac.nz/handle/2292/70718">
            Thesis <Arrow />
          </a>
        </nav>
      </div>
      <figure>
        {scenes.map((scene, i) => (
          <img
            key={scene.id}
            className={'photo-' + scene.id}
            hidden={i !== index && !(moving && i === previous)}
            aria-hidden={i !== index}
            alt={scene.alt}
            src={scene.image}
          />
        ))}
        {(scenes[index].id === 'island' || (moving && scenes[previous].id === 'island')) && (
          <FionaNote />
        )}
      </figure>
      <footer>
        <div className="switch">
          <button
            disabled={moving}
            onClick={() => navigate(-1)}
            className="round"
            aria-label="Previous location"
          >
            <svg viewBox="0 0 24 24">
              <path d="M21 12H3m7-7-7 7 7 7" />
            </svg>
          </button>
          <button
            disabled={moving}
            onClick={() => navigate(1)}
            className="round"
            aria-label="Next location"
          >
            <svg viewBox="0 0 24 24">
              <path d="M3 12h18m-7-7 7 7-7 7" />
            </svg>
          </button>
          <span className="num">
            0{index + 1} / 0{scenes.length}
          </span>
        </div>
        <div className="where" aria-live="polite">
          {renderLocation(scenes[index])}
          {moving && renderLocation(scenes[previous], true)}
        </div>
      </footer>
    </main>
  )
}
