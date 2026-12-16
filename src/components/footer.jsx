import { Arrow } from './icons'
import { business, personal, github, linkedin } from '../links'

export default function Footer() {
  return (
    <footer id="contact">
      <h2>Contact</h2>
      <div className="contacts">
        <div>
          <p>Business</p>
          <a href={'mailto:' + business}>{business} <Arrow /></a>
        </div>
        <div>
          <p>Personal</p>
          <a href={'mailto:' + personal}>{personal} <Arrow /></a>
        </div>
        <div className="profiles">
          <a href={github}>GitHub <Arrow /></a>
          <a href={linkedin}>LinkedIn <Arrow /></a>
        </div>
      </div>
      <div className="end">
        <span>© {new Date().getFullYear()} Maxwell Zhu</span>
        <a href="#top">Back to top <Arrow /></a>
      </div>
    </footer>
  )
}
