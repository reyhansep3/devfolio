import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { MdMenu } from 'react-icons/md'
import ResumeButton from './ResumeButton.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import { useTheme } from '../lib/theme.js'
import './shell.css'

const NAV_ITEMS = [
  { key: 'home', label: 'HOME', path: '/' },
  { key: 'formalities', label: 'ABOUT', path: '/formalities' },
  { key: 'project', label: 'PROJECT', path: '/project' },
  { key: 'blog', label: 'BLOG', path: '/blog' },
]

/** Desktop and tablet navigation: floats over the page. */
function Navbar({ section }) {
  return (
    <header className="navbar">
      <Link to="/" className="brand" aria-label="DEV/S3P home">
        <span className="brand__dev">&lt;DEV</span>
        <span className="brand__s3p">/S3P&gt;_</span>
      </Link>
      <nav className="nav-pill" aria-label="Main">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.key}
            to={item.path}
            className={`nav-pill__item${section === item.key ? ' is-active' : ''}`}
            aria-current={section === item.key ? 'page' : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="navbar__actions">
        <ThemeToggle />
        <div className="navbar__resume navbar__resume--wide"><ResumeButton /></div>
        <div className="navbar__resume navbar__resume--compact"><ResumeButton compact /></div>
      </div>
    </header>
  )
}

/** Phone navigation: app bar with a drawer. */
function MobileAppBar({ section, dark }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const go = (path) => {
    setOpen(false)
    navigate(path)
  }

  return (
    <>
      <header className="appbar">
        <div className="appbar__row">
          <button type="button" className="appbar__menu" aria-label="Open navigation menu" onClick={() => setOpen(true)}>
            <MdMenu size={24} />
          </button>
          <span className="brand brand--appbar">
            <span className="brand__dev">&lt;DEV</span>
            <span className="brand__s3p">/S3P</span>
            <span className="brand__dev">&gt;_</span>
          </span>
          <div className="appbar__action">
            <ThemeToggle />
            <ResumeButton lightBackground={!dark} />
          </div>
        </div>
        <div className="appbar__bottom">
          <ThemeToggle />
          <ResumeButton compact lightBackground={!dark} />
        </div>
      </header>

      <div className={`drawer-scrim${open ? ' is-open' : ''}`} onClick={() => setOpen(false)} />
      <nav className={`drawer${open ? ' is-open' : ''}`} aria-label="Navigation" aria-hidden={!open} inert={!open}>
        <p className="drawer__title">Navigation</p>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`drawer__item${section === item.key ? ' is-active' : ''}`}
            onClick={() => go(item.path)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </>
  )
}

const sectionFor = (pathname) => {
  if (pathname.startsWith('/formalities')) return 'formalities'
  if (pathname.startsWith('/project')) return 'project'
  if (pathname.startsWith('/blog')) return 'blog'
  return 'home'
}

/**
 * Layout route shared by the four top-level sections. It stays mounted while
 * the section changes, so the navigation never re-renders from scratch and
 * the active tab can animate from one item to the next.
 */
export default function SiteShell() {
  const section = sectionFor(useLocation().pathname)
  const theme = useTheme()
  // Every section takes one colour from the theme: paper by day, ink at night.
  const dark = theme === 'night'

  // Before paint, so the page colour never lags a frame behind the content.
  useLayoutEffect(() => {
    document.body.style.background = dark ? 'var(--ink)' : 'var(--paper)'
    return () => {
      document.body.style.background = ''
    }
  }, [dark])

  return (
    <div className={`site site--toon ${dark ? 'site--dark' : 'site--light'}`}>
      <Navbar section={section} />
      <MobileAppBar section={section} dark={dark} />
      <main><Outlet /></main>
    </div>
  )
}
