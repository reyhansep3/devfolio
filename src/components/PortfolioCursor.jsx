import { useEffect, useRef, useState } from 'react'

const QUERY = '(min-width: 800px) and (hover: hover) and (pointer: fine)'
const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

/** A decorative pointer layer: a dot that follows the mouse and a trailing label. */
export default function PortfolioCursor() {
  const [enabled, setEnabled] = useState(() => window.matchMedia(QUERY).matches)
  const dotRef = useRef(null)
  const bubbleRef = useRef(null)

  useEffect(() => {
    const media = window.matchMedia(QUERY)
    const update = () => setEnabled(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!enabled) return undefined
    const dotEl = dotRef.current
    const bubbleEl = bubbleRef.current
    let target = null
    let dot = { x: 0, y: 0 }
    let bubble = { x: 0, y: 0 }
    let lastTick = null
    let frame = 0

    const paint = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      const left = bubble.x + 16 + 56 > width ? bubble.x - 64 : bubble.x + 16
      const top = clamp(bubble.y - 17, 4, Math.max(4, height - 32))
      const tilt = clamp((target.x - bubble.x) / 220, -0.06, 0.06)
      dotEl.style.transform = `translate(${dot.x}px, ${dot.y}px)`
      bubbleEl.style.transform = `translate(${clamp(left, 4, width - 52)}px, ${top}px) rotate(${tilt}rad)`
    }

    const tick = (now) => {
      frame = 0
      if (!target) return
      const seconds = lastTick === null ? 1 / 60 : clamp((now - lastTick) / 1000, 0.001, 0.05)
      lastTick = now
      // The dot stays close to the pointer; the label trails just enough to sway.
      const follow = (point, time) => {
        const amount = 1 - Math.exp(-seconds / time)
        point.x += (target.x - point.x) * amount
        point.y += (target.y - point.y) * amount
      }
      follow(dot, 0.025)
      follow(bubble, 0.095)
      const settled =
        Math.hypot(dot.x - target.x, dot.y - target.y) < 0.2 &&
        Math.hypot(bubble.x - target.x, bubble.y - target.y) < 0.2
      if (settled) {
        dot = { ...target }
        bubble = { ...target }
        lastTick = null
      } else {
        frame = requestAnimationFrame(tick)
      }
      paint()
    }

    const show = (visible) => {
      dotEl.style.visibility = visible ? 'visible' : 'hidden'
      bubbleEl.style.visibility = visible ? 'visible' : 'hidden'
    }

    const move = (event) => {
      if (event.pointerType !== 'mouse') return
      const position = { x: event.clientX, y: event.clientY }
      if (!target) {
        dot = { ...position }
        bubble = { ...position }
        show(true)
      }
      target = position
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const leave = () => {
      target = null
      lastTick = null
      cancelAnimationFrame(frame)
      frame = 0
      show(false)
    }

    show(false)
    document.body.classList.add('custom-cursor-ready')
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('mouseleave', leave)
    window.addEventListener('blur', leave)
    return () => {
      cancelAnimationFrame(frame)
      document.body.classList.remove('custom-cursor-ready')
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('mouseleave', leave)
      window.removeEventListener('blur', leave)
    }
  }, [enabled])

  // Touch-sized layouts do not use the mouse cursor.
  if (!enabled) return null

  return (
    <div className="cursor-layer" aria-hidden="true">
      <div ref={dotRef} className="cursor-dot" />
      <div ref={bubbleRef} className="cursor-bubble">You</div>
    </div>
  )
}
