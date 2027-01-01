import { Link } from 'react-router-dom'
import { MdArrowOutward } from 'react-icons/md'
import { shelfProjects } from '../../data/projects.js'

export default function ProjectShelf() {
  return (
    <section className="shelf">
      <header className="shelf__heading">
        <p className="eyebrow shelf__eyebrow">03  /  THE SHELF</p>
        <h2 className="shelf__title">
          Things I built, and what each one <em>taught me.</em>
        </h2>
        <div className="rule-mark" />
      </header>

      <div className="shelf__list">
        {shelfProjects.map((project) => (
          <article key={project.slug} className="shelf__row">
            <Link
              className="shelf__image"
              to={`/project/${project.slug}`}
              aria-label={`Open ${project.title} project details`}
            >
              <img src={project.image} alt={project.imageLabel} loading="lazy" />
            </Link>
            <div className="shelf__copy">
              <p className="eyebrow shelf__kind">{project.number}  /  DAY-JOB</p>
              <h3><Link to={`/project/${project.slug}`}>{project.title}</Link></h3>
              <p className="shelf__description">{project.description}</p>
              <ul className="shelf__tags">
                {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
              </ul>
              <Link className="shelf__story" to={`/project/${project.slug}`}>Read the story →</Link>
            </div>
          </article>
        ))}
      </div>

      <Link className="btn shelf__all" to="/project">
        <MdArrowOutward size={18} />
        View all projects
      </Link>

      <footer className="shelf__footer">
        <span>{shelfProjects.length} entries on the shelf</span>
        <span>more in the logbook ↑</span>
      </footer>
    </section>
  )
}
