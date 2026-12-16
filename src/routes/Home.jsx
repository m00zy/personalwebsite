import portrait from '../assets/maxwell.webp'
import { GitHub, LinkedIn, Mail } from '../components/icons'
import { github, linkedin, business } from '../links'

export default function Home() {
  return (
    <section className="hero" aria-labelledby="name">
      <div>
        <p className="role">Software engineer</p>
        <h1 id="name">Maxwell Zhu<span>.</span></h1>
        <p className="bio">
          I build web apps and evaluate AI models. My background spans computer&nbsp;science,
          bioengineering and psychology.
        </p>
        <div className="actions">
          <a className="primary" href={'mailto:' + business}><Mail /> Get in touch</a>
          <a className="social" href={github} aria-label="GitHub"><GitHub /></a>
          <a className="social" href={linkedin} aria-label="LinkedIn"><LinkedIn /></a>
        </div>
      </div>
      <img className="portrait" src={portrait} width="1320" height="1021" alt="Maxwell Zhu in front of snow-covered mountains and a glacial lake" />
    </section>
  )
}
