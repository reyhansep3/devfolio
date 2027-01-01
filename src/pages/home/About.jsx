import { Link } from 'react-router-dom'
import Reveal from '../../components/Reveal.jsx'
import MessyLine from './MessyLine.jsx'
import PhoneWidget from './PhoneWidget.jsx'
import Routine from './Routine.jsx'

// "Who I am" (intro + phone chat) is hidden until the live chat is in use.
// Set to true to bring it back.
const SHOW_WHO_I_AM = false

export default function About() {
  return (
    <section className={`about${SHOW_WHO_I_AM ? '' : ' about--no-intro'}`}>
      {SHOW_WHO_I_AM && (
      <div className="about__intro">
        <Reveal className="about__phone">
          <PhoneWidget />
        </Reveal>

        <Reveal from="right" className="about__copy">
          <span className="about__pill">Who I am</span>
          <h2 className="about__title">
            Hello, I’m <em>Reyhan.</em>
          </h2>
          <MessyLine />
          <p className="about__lead">
            I’m a mobile enthusiast. I build apps that make the phone in your pocket a little more useful, so
            your day gets a little easier.
          </p>
          <Link to="/formalities" className="about__more">
            <span>More about me</span>
            <span className="about__more-arrow">↗</span>
          </Link>
        </Reveal>
      </div>
      )}

      <Routine />
    </section>
  )
}
