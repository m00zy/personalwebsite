import { Arrow } from '../components/icons'

export default function About() {
  return (
    <section id="background" aria-labelledby="background-title">
      <h2 id="background-title">Background</h2>
      <div className="background-row">
        <h3>Experience</h3>
        <div className="job">
          <div>
            <h4>Software Engineer</h4>
            <p className="detail">Everbridge<br />November 2025 – Present</p>
          </div>
          <p>I build software that helps keep people safe, working across the full stack with tools such as React, FastAPI and AWS.</p>
        </div>
        <div className="job">
          <div>
            <h4>AI Model Trainer</h4>
            <p className="detail">DataAnnotation<br />August 2024 – December 2025</p>
          </div>
          <p>I designed coding tasks to test where AI models struggled, built Docker environments for repeatable tests and compared the models’ results.</p>
        </div>
        <div className="job">
          <div>
            <h4>Graduate Teaching Assistant</h4>
            <p className="detail">University of Auckland<br />January 2022 – July 2024</p>
          </div>
          <p>I led computer science tutorials, helped undergraduates one-on-one and gave feedback on their assignments.</p>
        </div>
      </div>
      <div className="background-row">
        <h3>Education</h3>
        <div>
          <h4>University of Auckland</h4>
        </div>
        <ul>
          <li id="projects">
            Master of Engineering in Bioengineering, First Class Honours (2024)
            <br />
            <a className="thesis-link" href="https://hdl.handle.net/2292/70718">
              Master’s thesis <Arrow />
            </a>
          </li>
          <li>BSc (Hons) in Computer Science (2022)</li>
          <li>BSc in Computer Science and Psychology (2021)</li>
        </ul>
      </div>
    </section>
  )
}
