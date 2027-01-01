import ContactSection from '../../components/ContactSection.jsx'
import Hero from './Hero.jsx'
import About from './About.jsx'
import ProjectShelf from './ProjectShelf.jsx'
import AfterHours from './AfterHours.jsx'
import './home.css'

export default function HomePage() {
  return (
    <div className="home toon">
      <Hero />
      <About />
      <ProjectShelf />
      <AfterHours />
      <ContactSection homeContact />
    </div>
  )
}
