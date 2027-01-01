import { useState } from 'react'
import { useInView } from '../lib/useInView.js'
import { isInstantReveal } from '../lib/scroll.js'

/**
 * One-shot fade and slide for a block as it approaches the viewport.
 * It deliberately does not follow the scroll position continuously.
 */
export default function Reveal({
  children,
  from = 'left',
  delay = 0,
  duration = 480,
  className = '',
  as: Tag = 'div',
  ...rest
}) {
  const [instant] = useState(isInstantReveal)
  const [ref, inView] = useInView({ initial: instant })
  const classes = ['reveal', inView && 'is-visible', instant && 'is-instant', className]
    .filter(Boolean)
    .join(' ')

  return (
    <Tag
      ref={ref}
      className={classes}
      style={{
        '--reveal-x': from === 'left' ? '-8%' : '8%',
        '--reveal-delay': `${delay}ms`,
        '--reveal-duration': `${duration}ms`,
      }}
      {...rest}
    >
      {children}
    </Tag>
  )
}
