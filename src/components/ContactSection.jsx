import { useLocation, useNavigate } from 'react-router-dom'
import { MdArrowOutward, MdMailOutline } from 'react-icons/md'
import { FaGithub, FaInstagram, FaLinkedin } from 'react-icons/fa'
import Reveal from './Reveal.jsx'
import { animateScrollTo, requestStartFromBottom } from '../lib/scroll.js'
import './contact.css'

const RESOURCES = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/formalities' },
  { label: 'Project', path: '/project' },
  { label: 'Blog', path: '/blog' },
]

const isHome = (path) => path === '/' || path === '' || path === '/home'

/**
 * Footer / contact block that closes every page.
 * - `homeContact`: the home page variant, with the e-mail button.
 * - `darkStyle`: ink background instead of paper.
 */
export default function ContactSection({
  homeContact = false,
  darkStyle = false,
  eyebrow = '04  /  GET IN TOUCH',
  headline = 'Have an idea?\nLet’s make it real.',
}) {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // Same page: glide to the top. Another page: open it from the bottom and
  // scroll up. Phones navigate directly.
  const handleNavigate = (event, path) => {
    event.preventDefault()
    const samePage = (isHome(pathname) && isHome(path)) || pathname === path
    if (window.innerWidth < 800) {
      if (!samePage) navigate(path)
      return
    }
    if (samePage) {
      animateScrollTo(0, 600)
      return
    }
    requestStartFromBottom()
    navigate(path)
  }

  const classes = ['contact', darkStyle ? 'contact--dark' : 'contact--light', homeContact && 'contact--home']
    .filter(Boolean)
    .join(' ')

  return (
    <footer className={classes}>
      <div className="contact__top">
        <Reveal className="contact__intro">
          <p className="eyebrow contact__eyebrow">{homeContact ? '05  /  CONTACT ME' : eyebrow}</p>
          <h2 className="display contact__headline">{homeContact ? 'Let’s stay\nin touch.' : headline}</h2>
          <div className="rule-mark contact__mark" />
          <p className="contact__lead">
            {homeContact
              ? 'Feel free to contact me if you want to connect'
              : 'I care about the details that make a product useful. Explore my work and connect with me online.'}
          </p>
          {homeContact && (
            <>
              <a className="btn contact__mail" href="mailto:reyhanseptri@gmail.com">
                <MdMailOutline size={19} />
                reyhanseptri@gmail.com
              </a>
              <p className="eyebrow contact__or">OR FIND ME HERE</p>
            </>
          )}
          <div className="contact__socials">
            <a
              className="btn contact__social contact__social--primary"
              href="https://www.linkedin.com/in/reyhan-septri-asta"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaLinkedin size={17} />
              LinkedIn
            </a>
            <a className="btn contact__social" href="https://github.com/reyhansep3" target="_blank" rel="noopener noreferrer">
              <FaGithub size={17} />
              GitHub
            </a>
            <a
              className="btn contact__social"
              href="https://www.instagram.com/reyhansep3asta/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaInstagram size={17} />
              Instagram
            </a>
          </div>
        </Reveal>

        <Reveal from="right" delay={150} className="contact__links">
          <p className="eyebrow contact__links-title">KEEP EXPLORING</p>
          {RESOURCES.map((item) => (
            <a
              key={item.path}
              className="contact__link"
              href={`#${item.path}`}
              onClick={(event) => handleNavigate(event, item.path)}
            >
              <span>{item.label}</span>
              <span className="contact__link-arrow"><MdArrowOutward size={18} /></span>
            </a>
          ))}
        </Reveal>
      </div>

      <hr className="contact__divider" />
      <p className="contact__fine">© 2026 Reyhan Septri Asta. Built with care.</p>
      <p className="contact__fine">Made using React</p>
    </footer>
  )
}
