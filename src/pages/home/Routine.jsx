import { useEffect, useMemo, useRef, useState } from 'react'
import Reveal from '../../components/Reveal.jsx'

const STEPS = [
  { title: 'Check the backlog', text: 'See what’s on the plate today.' },
  { title: 'Shape the task', text: 'Cut it into small pieces I can actually finish.' },
  { title: 'First sip of coffee', text: 'Fuel up. This part isn’t optional.', coffee: true },
  { title: 'Start coding', text: 'Headphones on, notifications off.' },
  { title: 'Push it out', text: 'Open a PR and send the changes on their way.' },
  { title: 'Last sip of coffee', text: 'Cup’s empty, work’s done.', coffee: true },
  { title: 'Side projects', text: 'Play with the ideas that didn’t fit in the day.' },
  { title: 'Repeat', text: 'Sleep, wake up, do it all again.', repeat: true },
]
const FIRST_SIP = 2
const LAST_SIP = 5

/**
 * Where each step's dot sits, in the trail's own units: x is a percentage of
 * the width, y counts 100 per row. On wide screens the cards zig-zag and
 * overlap by half a row, so N steps use N + 1 rows; on phones they stack.
 */
function layoutFor(stacked) {
  const rows = stacked ? STEPS.length : STEPS.length + 1
  const dots = STEPS.map((_, i) =>
    stacked
      ? { x: i % 2 ? 9 : 5, y: (i + 0.5) * 100 }
      : { x: i % 2 ? 58 : 42, y: (i + 1) * 100 },
  )
  const start = { x: stacked ? 7 : 50, y: 0 }
  const end = { x: stacked ? 7 : 50, y: rows * 100 }
  return { rows, dots, points: [start, ...dots, end] }
}

/** A smooth curve through every point (Catmull-Rom turned into Béziers). */
function smoothPath(points) {
  const p = (i) => points[Math.max(0, Math.min(points.length - 1, i))]
  let d = `M${p(0).x} ${p(0).y}`
  for (let i = 0; i < points.length - 1; i += 1) {
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)]
    const c1 = { x: b.x + (c.x - a.x) / 6, y: b.y + (c.y - a.y) / 6 }
    const c2 = { x: c.x - (e.x - b.x) / 6, y: c.y - (e.y - b.y) / 6 }
    d += ` C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${c.x} ${c.y}`
  }
  return d
}

/** Little doodled mug. `level` (0–1) is how much coffee is left. */
function Mug({ level = 1, className = '' }) {
  const top = 12 + (1 - level) * 14
  return (
    <svg className={`mug ${className}`} viewBox="0 0 40 40" aria-hidden="true">
      <path className="mug__steam" d="M15 8 q-3 -3 0 -6 M22 8 q-3 -3 0 -6" />
      <clipPath id={`mug-fill-${className || 'x'}`}>
        <rect x="6" y={top} width="24" height={26 - (top - 12)} />
      </clipPath>
      <path className="mug__coffee" d="M8 12 h20 v16 a6 6 0 0 1 -6 6 h-8 a6 6 0 0 1 -6 -6 z"
        clipPath={`url(#mug-fill-${className || 'x'})`} />
      <path className="mug__body" d="M8 12 h20 v16 a6 6 0 0 1 -6 6 h-8 a6 6 0 0 1 -6 -6 z M28 16 h3 a4 4 0 0 1 0 8 h-3" />
    </svg>
  )
}

function LoopArrow() {
  return (
    <svg className="routine__loop" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M38 24 a14 14 0 1 1 -5 -10.7" />
      <path d="M34 6 l-1 8 l8 -1" />
    </svg>
  )
}

export default function Routine() {
  const [stacked, setStacked] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 799.98px)').matches,
  )
  const { rows, dots, points } = useMemo(() => layoutFor(stacked), [stacked])

  // The path is drawn in real pixels of the trail, so dashes and lengths stay
  // true; layout units are mapped onto the measured size.
  const trailRef = useRef(null)
  const [size, setSize] = useState({ w: 1000, h: 1000 })
  useEffect(() => {
    const node = trailRef.current
    if (!node) return undefined
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width && height) setSize({ w: width, h: height })
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const toPx = useMemo(
    () => (pt) => ({ x: (pt.x / 100) * size.w, y: (pt.y / (rows * 100)) * size.h }),
    [size, rows],
  )
  const d = useMemo(() => smoothPath(points.map(toPx)), [points, toPx])

  const pathRef = useRef(null)
  const mugRef = useRef(null)
  const [reached, setReached] = useState(-1)
  const [level, setLevel] = useState(1)

  useEffect(() => {
    const query = window.matchMedia('(max-width: 799.98px)')
    const onChange = () => setStacked(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  // The trail draws itself as it scrolls past the middle of the screen, and
  // the mug rides along the tip of the line, drinking as it goes.
  useEffect(() => {
    const trail = trailRef.current
    const path = pathRef.current
    const mug = mugRef.current
    if (!trail || !path || !mug) return undefined
    const total = path.getTotalLength()
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0

    const update = () => {
      frame = 0
      const rect = trail.getBoundingClientRect()
      const progress = still
        ? 1
        : Math.min(1, Math.max(0, (window.innerHeight * 0.6 - rect.top) / rect.height))
      path.style.strokeDashoffset = String(1 - progress)

      const point = path.getPointAtLength(progress * total)
      mug.style.left = `${point.x}px`
      mug.style.top = `${point.y}px`
      mug.style.opacity = progress > 0.01 && progress < 0.995 ? '1' : '0'

      const ys = dots.map((dot) => toPx(dot).y)
      setReached(ys.filter((y) => y <= point.y + 1).length - 1)
      const first = ys[FIRST_SIP]
      const last = ys[LAST_SIP]
      const repeatAt = ys[ys.length - 1]
      setLevel(
        point.y >= repeatAt - 1 ? 1 : point.y <= first ? 1 : point.y >= last ? 0 : 1 - (point.y - first) / (last - first),
      )
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [dots, toPx, d])

  return (
    <div className="routine">
      <Reveal className="routine__head">
        <p className="routine__eyebrow">A DAY IN THE LOOP</p>
        <h3 className="routine__title">
          How do I operate<span className="routine__q">?</span>
        </h3>
        <p className="routine__aside">(spoiler: coffee is involved)</p>
      </Reveal>

      <div className="routine__board">
        <ol ref={trailRef} className="routine__trail" style={{ '--rows': rows }}>
          <svg className="routine__path" viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden="true">
            <path className="routine__path-ghost" d={d} />
            <path ref={pathRef} className="routine__path-line" d={d} pathLength="1" />
          </svg>

          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className={[
                'routine__step',
                i % 2 ? 'is-right' : 'is-left',
                step.coffee && 'is-coffee',
                step.repeat && 'is-repeat',
                i <= reached && 'is-reached',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{ '--row': stacked ? i + 1 : i + 1 }}
            >
              <span
                className="routine__dot"
                style={{ left: `${dots[i].x}%`, top: `${(dots[i].y / (rows * 100)) * 100}%` }}
                aria-hidden="true"
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="routine__card">
                {step.coffee && <Mug className={i === FIRST_SIP ? 'is-full' : 'is-empty'} level={i === FIRST_SIP ? 1 : 0} />}
                {step.repeat && <LoopArrow />}
                <h4>{step.title}</h4>
                <p>{step.text}</p>
              </div>
            </li>
          ))}

          <span ref={mugRef} className="routine__rider" aria-hidden="true">
            <Mug className="rider" level={level} />
          </span>
        </ol>
      </div>
    </div>
  )
}
