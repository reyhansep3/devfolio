import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MdChatBubbleOutline, MdFullscreen, MdFullscreenExit, MdKeyboardDoubleArrowUp } from 'react-icons/md'
import PhoneChatScreen from './PhoneChatScreen.jsx'
import { images } from '../../assets/images.js'
import { prefersReducedMotion, setInstantReveal } from '../../lib/scroll.js'
import './phone.css'

const WEEKDAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']
const MONTHS = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER',
]
const pad = (value) => String(value).padStart(2, '0')
const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

/**
 * The phone on the home page: a lock screen that slides up (drag or tap) to
 * reveal the live chat. `expanded` is the fullscreen route; `fullscreen`
 * drops the device frame on small screens.
 */
export default function PhoneWidget({ fullscreen = false, expanded = false, initiallyUnlocked = false }) {
  const navigate = useNavigate()
  const phoneRef = useRef(null)
  const drag = useRef(null)
  const [unlocked, setUnlocked] = useState(initiallyUnlocked)
  const [showLock, setShowLock] = useState(!initiallyUnlocked)
  const [showChat, setShowChat] = useState(initiallyUnlocked)
  // 0 = lock screen covers the phone, 1 = lock screen fully slid away.
  const [slide, setSlide] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [duration, setDuration] = useState(420)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    if (unlocked) return undefined
    const timer = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(timer)
  }, [unlocked])

  const unlock = () => {
    if (unlocked) return
    setUnlocked(true)
    setShowChat(true)
    if (prefersReducedMotion() || slide >= 1) {
      setShowLock(false)
      return
    }
    setDuration(clamp(Math.round(420 * (1 - slide)), 150, 420))
    setSlide(1)
  }

  const cancelSwipe = () => {
    if (unlocked) return
    if (slide === 0) {
      setShowChat(false)
      return
    }
    setDuration(clamp(Math.round(300 * slide), 120, 300))
    setSlide(0)
  }

  const onSlideEnd = (event) => {
    if (event.target !== event.currentTarget || event.propertyName !== 'transform') return
    if (slide >= 1) setShowLock(false)
    else if (slide === 0 && !unlocked && !dragging) setShowChat(false)
  }

  const onPointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    drag.current = {
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
      distance: 0,
      onHint: Boolean(event.target.closest?.('.lock__hint')),
    }
    setDragging(true)
    setShowChat(true)
  }

  const onPointerMove = (event) => {
    const state = drag.current
    if (!state) return
    const elapsed = event.timeStamp - state.lastTime
    if (elapsed > 0) state.velocity = ((event.clientY - state.lastY) / elapsed) * 1000
    state.lastY = event.clientY
    state.lastTime = event.timeStamp
    state.distance = event.clientY - state.startY
    const height = phoneRef.current?.offsetHeight || 1
    setSlide(clamp(-state.distance / height, 0, 1))
  }

  const onPointerUp = () => {
    const state = drag.current
    if (!state) return
    drag.current = null
    setDragging(false)
    const tappedHint = state.onHint && Math.abs(state.distance) < 6
    if (tappedHint || state.distance < -55 || state.velocity < -350) unlock()
    else cancelSwipe()
  }

  const onPointerCancel = () => {
    if (!drag.current) return
    drag.current = null
    setDragging(false)
    cancelSwipe()
  }

  const toggleFullscreen = () => {
    if (expanded) {
      setInstantReveal(true)
      // Go back when the preview was opened from the portfolio; a direct
      // visit to the preview URL has nothing to go back to.
      if (window.history.state?.idx > 0) navigate(-1, { viewTransition: true })
      else navigate('/', { viewTransition: true })
    } else {
      navigate('/phone-preview', { state: { unlocked }, viewTransition: true })
    }
  }

  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`
  const date = `${WEEKDAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`
  const fullscreenLabel = expanded ? 'Back to normal size' : 'Open phone fullscreen'

  return (
    <div ref={phoneRef} className={`phone${fullscreen ? ' phone--frameless' : ''}`}>
      <div className="phone__screen">
        {showChat && <PhoneChatScreen fullscreen={fullscreen} active={unlocked} />}

        {showLock && (
          <div
            className="lock"
            style={{
              transform: `translateY(${-slide * 100}%)`,
              transition: dragging ? 'none' : `transform ${duration}ms var(--ease-out-cubic)`,
            }}
            onTransitionEnd={onSlideEnd}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
          >
            <img className="lock__wallpaper" src={images.phoneProfile} alt="Reyhan Septri Asta portrait" draggable="false" />
            <div className="lock__clock">
              <p className="lock__time">{time}</p>
              <p className="lock__date">{date}</p>
            </div>
            <div className="lock__notice">
              <span className="lock__notice-icon"><MdChatBubbleOutline size={18} /></span>
              <div>
                <p className="lock__notice-title">You can start a conversation</p>
                <p className="lock__notice-text">Start connecting with me via live chat</p>
              </div>
            </div>
            <button type="button" className="lock__hint" aria-label="Swipe up to unlock chat" onClick={unlock}>
              <MdKeyboardDoubleArrowUp size={27} className="lock__hint-arrow" />
              <span>Swipe up to unlock</span>
            </button>
          </div>
        )}

        {!fullscreen && <span className="phone__notch" />}
        {!fullscreen && <span className="phone__home-bar" />}

        <button
          type="button"
          className="phone__fullscreen"
          aria-label={fullscreenLabel}
          title={fullscreenLabel}
          onClick={toggleFullscreen}
        >
          {expanded ? <MdFullscreenExit size={24} /> : <MdFullscreen size={24} />}
        </button>
      </div>
    </div>
  )
}
