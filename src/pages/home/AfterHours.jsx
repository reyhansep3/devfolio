import { Link } from 'react-router-dom'
import { MdArrowOutward, MdOutlineMenuBook } from 'react-icons/md'
import Reveal from '../../components/Reveal.jsx'

const NOTES = [
  ['21:40', 'Read someone else’s repo', 'Code is a story too. I read it like one.'],
  ['22:15', 'Break something small', 'A tiny prototype. No deadline, no users, no pressure.'],
  ['23:05', 'Ask a local AI a real question', 'Quiet, offline, and surprisingly helpful.'],
  ['00:30', 'Write it down, then sleep', 'Today it’s a note. Tomorrow maybe a post or a tool.'],
]

// Star field for the window: [x%, y%, size px, twinkle delay s].
const STARS = [
  [8, 10, 3, 0], [22, 5, 2, 1.2], [38, 14, 2, 0.6], [55, 7, 3, 2.1], [70, 16, 2, 0.3],
  [12, 48, 2, 1.7], [90, 40, 2, 0.9], [6, 82, 3, 2.4], [48, 92, 2, 1.1], [93, 88, 3, 0.2],
]

export default function AfterHours() {
  return (
    <section className="night">
      <div className="night__main">
        <Reveal className="night__intro">
          <p className="night__eyebrow">04  /  NIGHT SHIFT</p>
          <h2 className="night__title">
            After the commit, the <em>curiosity</em> clocks in.
          </h2>
          <p className="night__lead">
            Side quests, half-built tools, and odd little experiments. Most start as a question nobody asked.
            The good ones grow up and solve a real problem.
          </p>
          <div className="night__actions">
            <Link className="btn night__btn night__btn--filled" to="/blog">
              <MdOutlineMenuBook size={18} />
              Open the logbook
            </Link>
            <Link className="btn night__btn" to="/project">
              <MdArrowOutward size={18} />
              See what’s brewing
            </Link>
          </div>
        </Reveal>

        <Reveal from="right" delay={120} className="night__window-wrap">
          <div className="night__window">
            <div className="night__sky" aria-hidden="true">
              {STARS.map(([x, y, size, delay]) => (
                <span
                  key={`${x}-${y}`}
                  className="night__star"
                  style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${delay}s` }}
                />
              ))}
              <svg className="night__moon" viewBox="0 0 80 80">
                <path d="M52 12 a30 30 0 1 0 16 44 a24 24 0 1 1 -16 -44 z" />
                <path className="night__moon-spark" d="M20 14 v10 M15 19 h10" />
              </svg>
            </div>

            <p className="night__window-label">tonight’s side quests</p>
            <ol className="night__notes">
              {NOTES.map(([time, title, text]) => (
                <li key={time} className="night__note">
                  <span className="night__tape" aria-hidden="true" />
                  <span className="night__time">{time}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>

      <footer className="night__footer">
        <span>
          lights low · terminal on<span className="night__cursor" aria-hidden="true">▍</span>
        </span>
        <span>keep scrolling ↓</span>
      </footer>
    </section>
  )
}
