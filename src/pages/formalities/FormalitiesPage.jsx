import { useState } from 'react'
import { MdCode, MdPhoneAndroid, MdPolyline } from 'react-icons/md'
import ContactSection from '../../components/ContactSection.jsx'
import Reveal from '../../components/Reveal.jsx'
import { useInView } from '../../lib/useInView.js'
import { experience } from '../../data/experience.js'
import { images } from '../../assets/images.js'
import './formalities.css'

const CATEGORIES = [
  {
    title: 'Web Development',
    description: 'Building modern, responsive web applications',
    Icon: MdCode,
    technologies: ['React', 'TypeScript', 'JavaScript', 'Laravel', 'HTML', 'CSS', 'TailwindCSS', 'Bootstrap', 'Firebase'],
  },
  {
    title: 'Backend & API',
    description: 'Creating robust and scalable backend services',
    Icon: MdPolyline,
    technologies: ['Golang', 'Laravel', 'REST API', 'MySQL', 'PostgreSQL', 'Firebase'],
  },
  {
    title: 'Mobile Development',
    description: 'Cross-platform mobile app development',
    Icon: MdPhoneAndroid,
    technologies: ['Flutter', 'React Native', 'Dart', 'Firebase', 'REST API', 'BLoC', 'Provider'],
  },
]

const INFRASTRUCTURE_TOOLS = ['Netlify', 'Figma', 'Git', 'Github', 'Gitlab', 'Insomnia', 'Postman', 'Firebase', 'Docker']

const pad = (value) => String(value).padStart(2, '0')

function SectionHead({ eyebrow, title, dark = false }) {
  return (
    <header className={`section-head${dark ? ' section-head--dark' : ''}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="display">{title}</h2>
      <div className="rule-mark" />
    </header>
  )
}

function AboutHero() {
  return (
    <section className="fhero">
      <Reveal duration={320} className="fhero__copy">
        <p className="eyebrow fhero__eyebrow">01  /  ABOUT</p>
        <h1 className="display fhero__title">{'Curiosity drives\nmy work.'}</h1>
        <div className="rule-mark fhero__mark" />
        <p className="fhero__lead">
          I’m Reyhan, a mobile developer in Jakarta. I enjoy turning ideas into useful products and working
          through the details that make them feel effortless.
        </p>
      </Reveal>
      <Reveal from="right" delay={60} duration={320} className="fhero__image">
        <img src={images.aboutPicture} alt="Reyhan at work" />
        <span className="eyebrow fhero__caption">REYHAN  /  JAKARTA</span>
      </Reveal>
    </section>
  )
}

function Story() {
  return (
    <section className="fsection fsection--paper">
      <SectionHead eyebrow="02  /  WHO I AM" title={'The person behind\nthe work.'} />
      <div className="story">
        <Reveal duration={750} className="story__images-col">
          <div className="story__images">
            <img className="story__image story__image--1" src={images.story1} alt="" loading="lazy" />
            <img className="story__image story__image--2" src={images.story2} alt="" loading="lazy" />
            <img className="story__image story__image--3" src={images.story3} alt="" loading="lazy" />
          </div>
        </Reveal>
        <Reveal from="right" delay={150} duration={750} className="story__copy">
          <h3>Hey, I’m Reyhan.</h3>
          <p>
            I’m a mobile developer and product enthusiast who enjoys turning ideas into seamless digital
            experiences. I focus on building products that are functional, intuitive, and enjoyable to use.
          </p>
          <p>
            I work across the product lifecycle, from understanding requirements and shaping user flows to
            building polished, production-ready experiences. I enjoy bringing design and engineering together.
          </p>
        </Reveal>
      </div>
    </section>
  )
}

function Expertise() {
  const [selected, setSelected] = useState(0)
  const category = CATEGORIES[selected]

  return (
    <section className="fsection fsection--ink">
      <SectionHead eyebrow="03  /  EXPERTISE" title={'The tools behind\nthe ideas.'} dark />
      <div className="expertise">
        <div className="expertise__choices" role="tablist" aria-label="Expertise areas">
          {CATEGORIES.map(({ title, description, Icon }, index) => (
            <button
              key={title}
              type="button"
              role="tab"
              aria-selected={index === selected}
              className={`expertise__choice${index === selected ? ' is-selected' : ''}`}
              onClick={() => setSelected(index)}
            >
              <Icon size={26} className="expertise__icon" />
              <span className="expertise__choice-title">{title}</span>
              <span className="expertise__choice-text">{description}</span>
            </button>
          ))}
        </div>

        <div key={selected} className="expertise__panel expertise__panel--stack" role="tabpanel">
          <p className="eyebrow">TECHNOLOGY STACK</p>
          <ul className="chips">
            {category.technologies.map((tool) => <li key={tool}>{tool}</li>)}
          </ul>
        </div>

        <div className="expertise__panel">
          <p className="eyebrow">INFRASTRUCTURE &amp; TOOLS</p>
          <ul className="chips">
            {INFRASTRUCTURE_TOOLS.map((tool) => <li key={tool}>{tool}</li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Experience() {
  return (
    <section className="fsection fsection--paper">
      <SectionHead eyebrow="04  /  WORK EXPERIENCE" title={'Where I’ve put\nit into practice.'} />
      <div className="experience">
        {experience.map((entry, index) => (
          <Reveal key={entry.id} from={index % 2 === 0 ? 'left' : 'right'} as="article" className="experience__entry">
            <p className="experience__number">{pad(index + 1)}</p>
            <div className="experience__content">
              <h3>{entry.jobTitle}</h3>
              <p className="experience__company">{entry.jobName}</p>
              <p className="experience__meta">
                <span>{entry.date.trim()}</span>
                <span>{entry.status.toUpperCase()}</span>
              </p>
              <ul className="experience__points">
                {entry.jobExperience.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <ul className="chips chips--light">
                {entry.tools.map((tool) => <li key={tool}>{tool}</li>)}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

const FIRST = 'There are no limits to what you can achieve.'
const SECOND = 'Whenever you doubt yourself, remember who you want to become.'

function AnimatedWords({ sentence, startIndex, className }) {
  return (
    <p className={`drives__words ${className}`} aria-hidden="true">
      {sentence.split(' ').map((word, index) => (
        <span key={index} style={{ animationDelay: `${(startIndex + index) * 75}ms` }}>{word}</span>
      ))}
    </p>
  )
}

function WhatDrivesMe() {
  const [ref, started] = useInView({ trigger: 0.8 })
  return (
    <section ref={ref} className={`drives${started ? ' is-started' : ''}`}>
      <p className="eyebrow drives__eyebrow">05  /  WHAT DRIVES ME</p>
      <div className="drives__quote" role="text" aria-label={`${FIRST} ${SECOND}`}>
        <AnimatedWords sentence={FIRST} startIndex={0} className="drives__words--first" />
        <AnimatedWords sentence={SECOND} startIndex={FIRST.split(' ').length} className="drives__words--second" />
      </div>
      <hr className="drives__divider" />
      <p className="drives__footnote">A REMINDER TO KEEP MOVING FORWARD</p>
    </section>
  )
}

export default function FormalitiesPage() {
  return (
    <div className="toon">
      <AboutHero />
      <Reveal from="right"><Story /></Reveal>
      <Reveal><Expertise /></Reveal>
      <Reveal from="right"><Experience /></Reveal>
      <WhatDrivesMe />
      <ContactSection darkStyle eyebrow="06  /  GET IN TOUCH" headline={'Let’s build\nwhat’s next.'} />
    </div>
  )
}
