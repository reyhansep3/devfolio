import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { MdArrowBack, MdArrowDownward } from 'react-icons/md'
import DetailAppBar from '../../components/DetailAppBar.jsx'
import { blogById } from '../../data/blog.js'
import { animateScrollTo } from '../../lib/scroll.js'
import './blog.css'

const pad = (value) => String(value).padStart(2, '0')
const text = (value) => (value === undefined || value === null ? '' : String(value))
const hasText = (value) => text(value).trim().length > 0
const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

/** Flattens nested sections into reading order, remembering each depth. */
function flattenSections(raw) {
  const entries = []
  let mainNumber = 0
  const add = (items, level) => {
    if (!Array.isArray(items)) return
    for (const section of items) {
      if (!isRecord(section)) continue
      if (level === 1) mainNumber += 1
      entries.push({ section, level, index: entries.length, displayNumber: mainNumber })
      add(section.sections, level + 1)
    }
  }
  add(raw, 1)
  return entries
}

function FlowLane({ label, steps, highlighted }) {
  const items = Array.isArray(steps) ? steps.map(String) : []
  return (
    <div className={`flow-lane${highlighted ? ' is-highlighted' : ''}`}>
      <p className="flow-lane__label">{label}</p>
      {items.map((step, index) => (
        <div key={index}>
          {index > 0 && <MdArrowDownward size={15} className="flow-lane__arrow" />}
          <p>{step}</p>
        </div>
      ))}
    </div>
  )
}

function Section({ entry, register }) {
  const { section, level, displayNumber, index } = entry
  const main = level === 1
  return (
    <section ref={(node) => register(index, node)} className={`article-section${main ? ' is-main' : ' is-nested'}`}>
      {main && <p className="eyebrow article-section__number">SECTION  {pad(displayNumber)}</p>}
      <h2>{text(section.title)}</h2>
      {hasText(section.question) && <p className="article-question">{section.question}</p>}
      {hasText(section.content) && <p className="article-paragraph">{section.content}</p>}

      {isRecord(section.illustration) && (
        <figure className="article-illustration">
          <figcaption>{text(section.illustration.caption) || 'Release flow'}</figcaption>
          <div className="article-illustration__lanes">
            <FlowLane label="MANUAL" steps={section.illustration.manual} />
            <FlowLane label="AUTOMATED" steps={section.illustration.automated} highlighted />
          </div>
        </figure>
      )}

      {hasText(section.code) && (
        <pre className="article-code"><code>{section.code}</code></pre>
      )}

      {isRecord(section.comparison) && (
        <div className="article-comparison">
          <div>
            <p className="eyebrow">BEFORE</p>
            <p>{text(section.comparison.before)}</p>
          </div>
          <div>
            <p className="eyebrow">AFTER</p>
            <p>{text(section.comparison.after)}</p>
          </div>
        </div>
      )}

      {isRecord(section.result) && (
        <dl className="article-result">
          <div><dt>BEFORE</dt><dd>{text(section.result.before_size) || '—'}</dd></div>
          <div><dt>AFTER</dt><dd>{text(section.result.after_size) || '—'}</dd></div>
          <div><dt>REDUCTION</dt><dd>{text(section.result.reduction) || '—'}</dd></div>
        </dl>
      )}

      {hasText(section.results_text) && <p className="article-paragraph article-paragraph--spaced">{section.results_text}</p>}
      {hasText(section.key_takeaway) && <p className="article-takeaway">{section.key_takeaway}</p>}
      {hasText(section.final_takeaway) && <p className="article-takeaway">{section.final_takeaway}</p>}
    </section>
  )
}

function TocItems({ entries, activeIndex, onSelect }) {
  return entries.map((entry) => (
    <button
      key={entry.index}
      type="button"
      className={`toc__item${entry.index === activeIndex ? ' is-active' : ''}${entry.level === 1 ? '' : ' is-nested'}`}
      style={{ paddingLeft: 10 + (entry.level - 1) * 12 }}
      onClick={() => onSelect(entry)}
    >
      {text(entry.section.title)}
    </button>
  ))
}

export default function BlogDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const blog = blogById(id)
  const entries = useMemo(() => flattenSections(blog?.sections), [blog])
  const nodes = useRef([])
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    document.body.style.background = blog ? 'var(--paper)' : '#fff'
    return () => {
      document.body.style.background = ''
    }
  }, [blog])

  // The active entry is the last section whose top has passed the upper part
  // of the viewport.
  useEffect(() => {
    const onScroll = () => {
      let active = 0
      nodes.current.forEach((node, index) => {
        if (node && node.getBoundingClientRect().top <= 220) active = index
      })
      setActiveIndex(active)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [entries])

  if (!blog) {
    return (
      <main className="notice-page">
        <Link to="/blog">Article unavailable. Back to writing</Link>
      </main>
    )
  }

  const register = (index, node) => {
    nodes.current[index] = node
  }

  const scrollToEntry = (entry) => {
    const node = nodes.current[entry.index]
    if (!node) return
    const offset = 56 + (window.innerHeight - 56) * 0.06
    animateScrollTo(Math.max(0, window.scrollY + node.getBoundingClientRect().top - offset), 450)
    setActiveIndex(entry.index)
  }

  const back = () => navigate('/blog')

  return (
    <div className="article-page toon">
      <DetailAppBar title="DEV / NOTES" backLabel="Back to writing" onBack={back} />

      <div className="article-layout">
        <div className="article-main">
          <header className="article-hero">
            <p className="eyebrow">FIELD NOTE  /  REYHAN SEPTRI ASTA</p>
            <h1>{blog.title ?? 'Untitled'}</h1>
            <div className="rule-mark" />
            <p className="article-hero__subtitle">{blog.subtitle ?? ''}</p>
          </header>

          <article className="article-body">
            <div className="article-body__inner">
              {entries.length > 0 && (
                <details className="toc-inline">
                  <summary>IN THIS ARTICLE</summary>
                  <TocItems entries={entries} activeIndex={activeIndex} onSelect={scrollToEntry} />
                </details>
              )}
              {entries.length === 0 && <p className="article-paragraph">No content available.</p>}
              {entries.map((entry) => <Section key={entry.index} entry={entry} register={register} />)}
              <button type="button" className="btn article-back" onClick={back}>
                <MdArrowBack size={18} />
                Back to writing
              </button>
            </div>
          </article>
        </div>

        <aside className="toc" aria-label="On this page">
          <p className="eyebrow toc__title">ON THIS PAGE</p>
          <TocItems entries={entries} activeIndex={activeIndex} onSelect={scrollToEntry} />
        </aside>
      </div>
    </div>
  )
}
