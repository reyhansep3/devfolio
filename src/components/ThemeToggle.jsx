import { setTheme, useTheme } from '../lib/theme.js'
import './theme-toggle.css'

/** Switch between the light and night palettes; names the mode it is in. */
export default function ThemeToggle() {
  const night = useTheme() === 'night'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={night}
      aria-label="Night mode"
      className={`theme-toggle${night ? ' is-night' : ''}`}
      onClick={() => setTheme(night ? 'light' : 'night')}
    >
      <span className="theme-toggle__label" aria-hidden="true">
        <span className="theme-toggle__words">
          <span>Lightmode</span>
          <span>Nightmode</span>
        </span>
      </span>
      <span className="theme-toggle__track" aria-hidden="true">
        <span className="theme-toggle__star theme-toggle__star--1" />
        <span className="theme-toggle__star theme-toggle__star--2" />
        <span className="theme-toggle__star theme-toggle__star--3" />
        <span className="theme-toggle__thumb" />
      </span>
    </button>
  )
}
