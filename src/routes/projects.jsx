import { Arrow } from '../components/icons'
import { github } from '../links'
import chess from '../assets/chess.svg'
import trivia from '../assets/trivia.svg'
import signal from '../assets/signal.webp'

const projects = [
  {
    name: 'Neuronal activity reconstruction',
    art: signal,
    description: 'I developed a Python pipeline that extracts neuronal spikes from calcium imaging data and uses them to build and optimise computational models of neuronal circuits.',
    source: 'https://github.com/ABI-Animus-Laboratory/neurodynamics',
  },
  {
    name: 'Interactive chessboard',
    art: chess,
    description: 'A React interface for moving chess pieces by dragging and dropping them anywhere on the board.',
    source: github + '/ChessGame',
    demo: 'https://chess.maxwellzhudev.com/',
  },
  {
    name: 'Trivia app',
    art: trivia,
    description: 'A React quiz app that lets you pick a topic, set the difficulty and number of questions, and review previous scores.',
    source: github + '/TriviaApp',
    demo: 'https://trivia.maxwellzhudev.com/',
  },
]

export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title">
      <div className="section-head">
        <h2 id="projects-title">Selected projects</h2>
        <a href={github + '?tab=repositories'}>More on GitHub <Arrow /></a>
      </div>
      <div className="projects">
        {projects.map(({name, art, description, source, demo}) => (
          <article key={name}>
            <h3>
              <a href={demo || source}>
                <span className="cover"><img src={art} alt="" width="600" height="380" /></span>
                {name}
              </a>
            </h3>
            <p>{description}</p>
            <div className="project-links">
              {demo && <a href={demo} aria-label={'Open ' + name}>Live demo <Arrow /></a>}
              <a href={source} aria-label={name + ' on GitHub'}>GitHub <Arrow /></a>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
