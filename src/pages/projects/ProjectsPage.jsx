import { Link } from 'react-router-dom'
import { MdArrowOutward } from 'react-icons/md'
import ContactSection from '../../components/ContactSection.jsx'
import Reveal from '../../components/Reveal.jsx'
import { projects } from '../../data/projects.js'
import './projects.css'

const pad = (value) => String(value).padStart(2, '0')

function ArchiveCard({ project, number }) {
  return (
    <Link to={`/project/${project.slug}`} className="archive-card">
      <div className="archive-card__preview">
        <img
          className={`archive-card__image archive-card__image--${project.preview}`}
          src={project.image}
          alt={`${project.title} preview`}
          loading="lazy"
        />
      </div>
      <div className="archive-card__details">
        <p className="eyebrow">PROJECT  {pad(number)}</p>
        <h3>{project.title}</h3>
        <p className="archive-card__description">{project.description}</p>
        <ul className="archive-card__tools">
          {project.tools.map((tool) => <li key={tool}>{tool}</li>)}
        </ul>
        <p className="archive-card__cta">
          <span>VIEW PROJECT</span>
          <MdArrowOutward size={16} />
        </p>
      </div>
    </Link>
  )
}

export default function ProjectsPage() {
  const count = pad(projects.length)
  return (
    <div className="archive toon">
      <section className="archive-hero">
        <Reveal duration={320} className="archive-hero__copy">
          <p className="eyebrow">PROJECT ARCHIVE  /  REYHAN SEPTRI ASTA</p>
          <h1 className="display">
            {'Built for work.\n'}
            <em>Made to last.</em>
          </h1>
          <div className="rule-mark" />
        </Reveal>
        <Reveal from="right" delay={60} duration={320} className="archive-hero__aside">
          <p className="archive-hero__count">{count}</p>
          <p className="eyebrow">PROJECTS IN THE ARCHIVE</p>
          <p className="archive-hero__lead">
            A collection of production and personal projects shaped around useful mobile experiences and clear
            implementation.
          </p>
        </Reveal>
      </section>

      <section className="archive-index">
        <p className="eyebrow archive-index__eyebrow">THE INDEX  /  01—{count}</p>
        <div className="archive-index__list">
          {projects.map((project, index) => (
            <ArchiveCard key={project.slug} project={project} number={index + 1} />
          ))}
        </div>
      </section>

      <ContactSection eyebrow="07  /  GET IN TOUCH" />
    </div>
  )
}
