import { useLayoutEffect } from 'react'
import Header from './components/header'
import Home from './routes/Home'
import Projects from './routes/projects'
import About from './routes/about'
import Footer from './components/footer'

export default function Root() {
  useLayoutEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <div className="page" id="top">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Home />
        <Projects />
        <About />
      </main>
      <Footer />
    </div>
  )
}
