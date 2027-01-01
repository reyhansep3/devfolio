import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import PhoneWidget from './PhoneWidget.jsx'
import './phone.css'

const PHONE_QUERY = '(max-width: 599.98px)'

/** Fullscreen phone: framed and centred on large screens, edge to edge on phones. */
export default function PhonePreviewPage() {
  const { state } = useLocation()
  const [isPhone, setIsPhone] = useState(() => window.matchMedia(PHONE_QUERY).matches)

  useEffect(() => {
    const media = window.matchMedia(PHONE_QUERY)
    const update = () => setIsPhone(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    document.body.style.background = isPhone ? '#0c0c0c' : 'var(--paper)'
    return () => {
      document.body.style.background = ''
    }
  }, [isPhone])

  return (
    <main className={`phone-preview${isPhone ? ' phone-preview--phone' : ''}`}>
      <PhoneWidget fullscreen={isPhone} expanded initiallyUnlocked={state?.unlocked === true} />
    </main>
  )
}
