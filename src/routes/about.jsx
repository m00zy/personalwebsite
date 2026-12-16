export default function About() {
  return (
    <section id="background" aria-labelledby="background-title">
      <h2 id="background-title">Background</h2>
      <div className="background-row">
        <h3>Experience</h3>
        <div>
          <h4>AI Model Trainer</h4>
          <p className="detail">DataAnnotation · <span>Started August 2024</span></p>
          <p>I’ve designed coding tasks to test where AI models struggle, built Docker environments for repeatable tests and compared the models’ results.</p>
        </div>
        <div>
          <h4>Graduate Teaching Assistant</h4>
          <p className="detail">University of Auckland · <span>2022–2024</span></p>
          <p>I led computer science tutorials, helped undergraduates one-on-one and gave feedback on their assignments.</p>
        </div>
      </div>
      <div className="background-row">
        <h3>Education</h3>
        <div>
          <h4>University of Auckland</h4>
        </div>
        <ul>
          <li>Master of Engineering in Bioengineering, First Class Honours (2024)</li>
          <li>BSc (Hons) in Computer Science (2022)</li>
          <li>BSc in Computer Science and Psychology (2021)</li>
        </ul>
      </div>
    </section>
  )
}
