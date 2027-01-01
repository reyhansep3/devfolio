import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'devfolio-theme'
const SWITCH_MS = 420
const listeners = new Set()
let switchTimer = 0

// index.html applies the saved theme to <html> before first paint; this
// module reads it back from there.
export const getTheme = () => (document.documentElement.dataset.theme === 'night' ? 'night' : 'light')

export function setTheme(theme) {
  const root = document.documentElement
  // Colours ease across for the length of the switch only, so ordinary
  // interactions keep their own timings.
  root.classList.add('theme-switching')
  clearTimeout(switchTimer)
  switchTimer = setTimeout(() => root.classList.remove('theme-switching'), SWITCH_MS)

  if (theme === 'night') root.dataset.theme = 'night'
  else delete root.dataset.theme
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Private mode: the choice simply lasts for this visit.
  }
  listeners.forEach((listener) => listener())
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Current theme, shared by every toggle on the page. */
export const useTheme = () => useSyncExternalStore(subscribe, getTheme)
