import { Link } from 'react-router-dom'
import { MdArrowOutward } from 'react-icons/md'
import ContactSection from '../../components/ContactSection.jsx'
import Reveal from '../../components/Reveal.jsx'
import { blogs } from '../../data/blog.js'
import './blog.css'

const pad = (value) => String(value).padStart(2, '0')

function JournalCard({ blog, index }) {
  return (
    <Link to={`/blog/${blog.id}`} className="journal-card">
      <div className="journal-card__image">
        <span className="eyebrow">DEV / NOTES</span>
      </div>
      <div className="journal-card__details">
        <p className="eyebrow">FIELD NOTE  {pad(index)}</p>
        <h3>{blog.title ?? 'Untitled'}</h3>
        <p className="journal-card__subtitle">{blog.subtitle ?? ''}</p>
        <p className="journal-card__cta">
          <span>READ ARTICLE</span>
          <MdArrowOutward size={16} />
        </p>
      </div>
    </Link>
  )
}

export default function BlogPage() {
  return (
    <div className="toon">
      <section className="blog-hero">
        <Reveal duration={320}>
          <p className="eyebrow blog-hero__eyebrow">WRITING  /  FIELD NOTES</p>
          <h1 className="display">{'Ideas, lessons,\nand things worth\nsharing.'}</h1>
          <div className="rule-mark" />
          <p className="blog-hero__lead">
            Thoughts from building mobile products: the problems, experiments, and lessons along the way.
          </p>
        </Reveal>
      </section>

      <section className="journal">
        <p className="eyebrow journal__eyebrow">01  /  THE JOURNAL</p>
        <h2>Latest writing.</h2>
        <div className="rule-mark journal__mark" />
        <div className="journal__list">
          {blogs.length === 0 && <p className="journal__empty">No articles yet.</p>}
          {blogs.map((blog, index) => (
            <Reveal key={blog.id} from={index % 2 === 0 ? 'left' : 'right'}>
              <JournalCard blog={blog} index={index + 1} />
            </Reveal>
          ))}
        </div>
      </section>

      <ContactSection darkStyle eyebrow="02  /  GET IN TOUCH" />
    </div>
  )
}
