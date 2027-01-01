const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

let cancelCurrent = null

/** Scrolls the window to `top` over `duration` ms with an ease-in-out cubic. */
export function animateScrollTo(top, duration = 600) {
  cancelCurrent?.()
  const start = window.scrollY
  const distance = top - start
  if (Math.abs(distance) < 1) return
  if (prefersReducedMotion() || duration <= 0) {
    window.scrollTo(0, top)
    return
  }

  let frame = 0
  let startTime = null
  const stop = () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('wheel', stop)
    window.removeEventListener('touchstart', stop)
    cancelCurrent = null
  }
  const step = (now) => {
    if (startTime === null) startTime = now
    const progress = Math.min((now - startTime) / duration, 1)
    window.scrollTo(0, start + distance * easeInOutCubic(progress))
    if (progress < 1) frame = requestAnimationFrame(step)
    else stop()
  }
  // The visitor always wins over a scripted scroll.
  window.addEventListener('wheel', stop, { passive: true })
  window.addEventListener('touchstart', stop, { passive: true })
  cancelCurrent = stop
  frame = requestAnimationFrame(step)
}

// Set by the footer links before navigating to another page: the destination
// opens at the bottom and scrolls up to the top.
let startFromBottom = false
export const requestStartFromBottom = () => {
  startFromBottom = true
}
export const consumeStartFromBottom = () => {
  const value = startFromBottom
  startFromBottom = false
  return value
}

// Set when returning from the fullscreen phone, so content that was already
// revealed is not animated in a second time.
let instantReveal = false
export const setInstantReveal = (value) => {
  instantReveal = value
}
export const isInstantReveal = () => instantReveal
