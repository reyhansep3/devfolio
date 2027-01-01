import { useEffect, useRef, useState } from 'react'

/**
 * One-shot visibility flag. Becomes true once the element's top edge is above
 * `trigger` (a fraction of the viewport height) and never goes back.
 */
export function useInView({ trigger = 0.85, initial = false } = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(initial)

  useEffect(() => {
    const node = ref.current
    if (!node || inView) return undefined
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return undefined
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      // The huge top margin makes everything above the trigger line count as
      // seen, including content skipped over by a jump (End key, anchor).
      { rootMargin: `100000px 0px -${Math.round((1 - trigger) * 100)}% 0px` },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [inView, trigger])

  return [ref, inView]
}
