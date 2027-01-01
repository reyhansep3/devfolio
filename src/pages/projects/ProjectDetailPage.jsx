import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { MdArrowBack, MdArrowOutward } from 'react-icons/md'
import DetailAppBar from '../../components/DetailAppBar.jsx'
import { projectBySlug } from '../../data/projects.js'
import './projects.css'

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const project = projectBySlug(slug)

  useEffect(() => {
    document.body.style.background = project ? 'var(--paper)' : '#fff'
    return () => {
      document.body.style.background = ''
    }
  }, [project])

  if (!project) {
    return (
      <main className="notice-page">
        <Link to="/project">Project unavailable. Back to projects</Link>
      </main>
    )
  }

  return (
    <div className="project-detail toon">
      <DetailAppBar title="DEV / PROJECTS" backLabel="Back to projects" onBack={() => navigate('/project')} />

      <section className="project-detail__hero">
        <div className="project-detail__inner">
          <p className="eyebrow">PROJECT DETAIL  /  REYHAN SEPTRI ASTA</p>
          <h1>{project.title}</h1>
          <p className="project-detail__lead">{project.description}</p>
          <div className={`project-detail__figure${project.slug === 'qa-hub' ? ' project-detail__figure--wide' : ''}`}>
            <img src={project.image} alt={`${project.title} preview`} />
          </div>
        </div>
      </section>

      <section className="project-detail__body">
        <div className="project-detail__inner project-detail__columns">
          <div className="project-detail__story">
            <p className="eyebrow">01  /  ABOUT THE APP</p>
            <h2>What is {project.title}?</h2>
            <p className="project-detail__overview">{project.overview}</p>
            <p className="eyebrow project-detail__does">02  /  WHAT IT DOES</p>
            <ul className="project-detail__highlights">
              {project.highlights.map((highlight) => (
                <li key={highlight}>
                  <MdArrowOutward size={18} />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="project-detail__facts">
            <p className="eyebrow">03  /  BUILT WITH</p>
            <ul className="project-detail__tools">
              {project.tools.map((tool) => <li key={tool}>{tool}</li>)}
            </ul>
            {project.link && (
              <a className="btn project-detail__link" href={project.link} target="_blank" rel="noopener noreferrer">
                <MdArrowOutward size={18} />
                {project.linkLabel ?? 'View app'}
              </a>
            )}
            {project.secondaryLink && (
              <a
                className="btn project-detail__link project-detail__link--secondary"
                href={project.secondaryLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MdArrowOutward size={18} />
                {project.secondaryLinkLabel ?? 'View app'}
              </a>
            )}
            <Link className="btn project-detail__all" to="/project">
              <MdArrowBack size={17} />
              All projects
            </Link>
          </aside>
        </div>
      </section>
    </div>
  )
}
