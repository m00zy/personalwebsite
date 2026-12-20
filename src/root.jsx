import { useLayoutEffect, useRef, useState, useCallback } from 'react'
import { Arrow } from './components/icons'
import { github, linkedin, business } from './links'
import portrait from './assets/maxwell.webp'
import sunset from './assets/piha.webp'
import forest from './assets/forest.webp'
import edge from './assets/edge.webp'
import resume from './assets/Resume.pdf'
import { mountHorizon } from './horizon'

const scenes = [
  {
    id: 'alpine',
    name: 'Aoraki / Mount Cook',
    date: '2023-06',
    month: 'June 2023',
    coords: '43°35′42″ S  170°08′33″ E',
    image: portrait,
    alt: 'Maxwell Zhu in front of the snow-covered Southern Alps and glacial lake',
  },
  {
    id: 'piha',
    name: 'Piha Beach',
    date: '2025-03',
    month: 'March 2025',
    coords: '36°57′ S  174°28′ E',
    image: sunset,
    alt: 'Maxwell facing the sunset over the dunes at Piha Beach',
  },
  {
    id: 'nyc',
    name: 'Edge, New York City',
    date: '2024-01',
    month: 'January 2024',
    coords: '40°45′14″ N  74°00′02″ W',
    image: edge,
    alt: 'Maxwell at Edge above the lights of Manhattan at night',
  },
  {
    id: 'forest',
    name: 'Tāne Mahuta',
    date: '2025-11',
    month: 'November 2025',
    coords: '35°36′03″ S  173°31′38″ E',
    image: forest,
    alt: 'Maxwell photographing the towering trunk and sunlit canopy of Tāne Mahuta',
  },
]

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
      <canvas aria-hidden="true"></canvas>
      <canvas id="coast" aria-hidden="true" />
      <canvas id="city" aria-hidden="true" />
      <canvas id="forest" aria-hidden="true" />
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
        {scenes.map((scene, i) => (
          <img
            key={scene.id}
            className={'photo-' + scene.id}
            aria-hidden={i !== index}
            alt={scene.alt}
            src={scene.image}
          />
        ))}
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
