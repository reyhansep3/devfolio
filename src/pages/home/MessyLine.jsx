import { useEffect, useRef, useState } from 'react'
import { useInView } from '../../lib/useInView.js'

/**
 * A tangled stroke that straightens out. The knot keeps its height while the
 * line stretches to the available width, so the path is rebuilt from the
 * measured width instead of scaling the whole drawing.
 */
export default function MessyLine() {
  const [ref, inView] = useInView({ trigger: 1 })
  const [width, setWidth] = useState(600)
  const svgRef = useRef(null)

  useEffect(() => {
    const node = svgRef.current
    if (!node) return undefined
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width || 600))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const x = (value) => ((value * width) / 600).toFixed(2)
  const d =
    `M${x(0)} 20 C${x(20)} 0,${x(40)} 40,${x(60)} 20 S${x(100)} 0,${x(120)} 24 ` +
    `S${x(160)} 38,${x(180)} 14 S${x(220)} 6,${x(240)} 22 S${x(270)} 20,${x(300)} 20 L${x(600)} 20`

  return (
    <div ref={ref} className="messy-line">
      <svg ref={svgRef} role="img" aria-label="A tangled line that straightens out" width="100%" height="40">
        <path className={inView ? 'is-drawn' : ''} d={d} pathLength="1" />
      </svg>
    </div>
  )
}
