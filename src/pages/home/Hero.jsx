import { MdArrowDownward } from 'react-icons/md'
import Reveal from '../../components/Reveal.jsx'
import { images } from '../../assets/images.js'

/** Hand-drawn wiggle that sits under the last words of the headline. */
function Squiggle() {
  return (
    <svg className="hero__squiggle" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
      <path d="M4 14 C 30 4, 52 22, 78 12 S 128 4, 152 14 S 204 22, 228 11 S 276 6, 296 13" pathLength="1" />
    </svg>
  )
}

/** Little ink marks around the sticker, drawn in the portrait's own line. */
function Doodles() {
  return (
    <svg className="hero__doodles" viewBox="0 0 400 520" aria-hidden="true">
      {/* sparkle, top right */}
      <path className="hero__doodle hero__doodle--pop" d="M352 64 L352 104 M332 84 L372 84" />
      <path className="hero__doodle" d="M318 40 l10 12 M378 38 l-9 13" />
      {/* dots, bottom right */}
      <circle className="hero__dot" cx="372" cy="430" r="6" />
      <circle className="hero__dot hero__dot--ink" cx="346" cy="462" r="4" />
    </svg>
  )
}

export default function Hero() {
  return (
    <section className="hero">
      <Reveal duration={320} className="hero__copy">
        <p className="hero__kicker">
          REYHAN SEPTRI ASTA  /  MOBILE DEVELOPER
        </p>
        <h1 className="display hero__title">
          {'Building digital\nexperiences that\n'}
          <span className="hero__underline">
            feel right.
            <Squiggle />
          </span>
        </h1>
        <p className="hero__lead">
          I’m a Flutter-focused software engineer in Jakarta. I turn ideas into thoughtful, fast, and useful
          mobile products.
        </p>
        <p className="hero__scroll">
          <span>SCROLL TO EXPLORE</span>
          <MdArrowDownward size={19} />
        </p>
      </Reveal>

      <Reveal from="right" delay={60} duration={320} className="hero__portrait-wrap">
        <figure className="sticker">
          <Doodles />
          <img
            className="sticker__img"
            src={images.profileCartoon}
            alt="Cartoon portrait of Reyhan Septri Asta in a black jacket"
            width="840"
            height="1120"
            fetchPriority="high"
          />
          <figcaption className="sticker__bubble">hi, I’m Reyhan!</figcaption>
        </figure>
      </Reveal>
    </section>
  )
}
