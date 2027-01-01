import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { animateScrollTo, consumeStartFromBottom, setInstantReveal } from '../lib/scroll.js'

/**
 * Runs after React Router's own scroll restoration. Handles the footer
 * effect: when a footer link opens another page, that page starts at the
 * bottom and glides up to the top.
 */
export default function ScrollManager() {
  const { pathname } = useLocation()

  useEffect(() => {
    let frame = 0
    if (consumeStartFromBottom()) {
      window.scrollTo(0, document.documentElement.scrollHeight)
      frame = requestAnimationFrame(() => animateScrollTo(0, 750))
    }
    const reset = requestAnimationFrame(() => setInstantReveal(false))
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(reset)
    }
  }, [pathname])

  return null
}
