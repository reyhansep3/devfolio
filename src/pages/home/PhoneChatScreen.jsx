import { useEffect, useRef, useState } from 'react'
import { MdArrowUpward } from 'react-icons/md'
import { PhoneChatSocket } from '../../lib/chatSocket.js'
import { prefersReducedMotion } from '../../lib/scroll.js'
import { images } from '../../assets/images.js'

const CHAT_SOCKET_URL = import.meta.env.VITE_CHAT_WS_URL ?? ''
const SUGGESTIONS = ['Hi', 'Can we connect?', "Let's work together"]
const NAME_KEY = 'devfolio-chat-name'
const MAX_NAME = 40

const greetingsFor = (name) => [
  { text: name ? `Hello ${name} 👋` : 'Hello 👋', fromVisitor: false },
  { text: 'What are you thinking of?', fromVisitor: false },
]

// The name lasts for the browser tab, so opening the phone fullscreen does
// not ask again.
const readName = () => {
  try {
    return sessionStorage.getItem(NAME_KEY) ?? ''
  } catch {
    return ''
  }
}
const saveName = (name) => {
  try {
    sessionStorage.setItem(NAME_KEY, name)
  } catch {
    // Private mode: the name simply lasts for this screen.
  }
}

/** Asked once, before the chat: who is saying hi? */
function NamePrompt({ active, onSubmit }) {
  const [value, setValue] = useState('')
  const [touched, setTouched] = useState(false)
  const inputRef = useRef(null)
  const name = value.trim()

  // Focus only once the lock screen is gone; the chat is also rendered
  // underneath while the visitor is still dragging.
  useEffect(() => {
    if (active) inputRef.current?.focus({ preventScroll: true })
  }, [active])

  const submit = (event) => {
    event.preventDefault()
    setTouched(true)
    if (name) onSubmit(name.slice(0, MAX_NAME))
  }

  return (
    <div className="name-prompt">
      <form className="name-prompt__card" onSubmit={submit} noValidate>
        <span className="name-prompt__wave" aria-hidden="true">👋</span>
        <label className="name-prompt__title" htmlFor="chat-visitor-name">Hello, what’s your name?</label>
        <p className="name-prompt__hint">So Reyhan knows who he’s talking to.</p>
        <input
          ref={inputRef}
          id="chat-visitor-name"
          className="name-prompt__input"
          value={value}
          maxLength={MAX_NAME}
          autoComplete="given-name"
          enterKeyHint="go"
          placeholder="Your name"
          aria-invalid={touched && !name}
          aria-describedby={touched && !name ? 'chat-visitor-name-error' : undefined}
          onChange={(event) => setValue(event.target.value)}
        />
        {touched && !name && (
          <p id="chat-visitor-name-error" className="name-prompt__error">Type a name first, any name works.</p>
        )}
        <button type="submit" className="name-prompt__submit">
          Start chatting <span aria-hidden="true">→</span>
        </button>
      </form>
    </div>
  )
}

/** Chips that can be dragged sideways with the mouse as well as touch. */
function Suggestions({ onSelected }) {
  const stripRef = useRef(null)
  const drag = useRef(null)

  const onPointerDown = (event) => {
    if (event.pointerType !== 'mouse') return
    drag.current = { startX: event.clientX, scrollLeft: stripRef.current.scrollLeft, moved: false }
  }
  const onPointerMove = (event) => {
    const state = drag.current
    if (!state || event.buttons === 0) return
    const delta = event.clientX - state.startX
    if (Math.abs(delta) > 4) state.moved = true
    stripRef.current.scrollLeft = state.scrollLeft - delta
  }
  const select = (suggestion) => {
    const moved = drag.current?.moved
    drag.current = null
    if (!moved) onSelected(suggestion)
  }

  return (
    <div ref={stripRef} className="chat__suggestions" onPointerDown={onPointerDown} onPointerMove={onPointerMove}>
      {SUGGESTIONS.map((suggestion) => (
        <button key={suggestion} type="button" className="chat__chip" onClick={() => select(suggestion)}>
          <span>{suggestion}</span>
        </button>
      ))}
    </div>
  )
}

export default function PhoneChatScreen({ fullscreen, active = true }) {
  const [name, setName] = useState(readName)
  const [messages, setMessages] = useState(() => greetingsFor(readName()))
  const [draft, setDraft] = useState('')
  const [connected, setConnected] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const socketRef = useRef(null)
  const listRef = useRef(null)
  const inputRef = useRef(null)

  // Connect once the visitor has a name, so the hello carries it.
  useEffect(() => {
    if (!CHAT_SOCKET_URL || !name) return undefined
    setConnecting(true)
    const socket = new PhoneChatSocket({
      url: CHAT_SOCKET_URL,
      name,
      onMessage: (text) => setMessages((current) => [...current, { text, fromVisitor: false }]),
      onConnectionChanged: (value) => {
        setConnected(value)
        setConnecting(false)
      },
    })
    socketRef.current = socket
    socket.connect()
    return () => {
      socket.dispose()
      socketRef.current = null
    }
  }, [name])

  const submitName = (value) => {
    saveName(value)
    setName(value)
    setMessages(greetingsFor(value))
  }

  // Keep the newest message in view.
  useEffect(() => {
    const list = listRef.current
    if (!list || messages.length <= 2) return
    list.scrollTo({ top: list.scrollHeight, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [messages])

  const resizeInput = () => {
    const input = inputRef.current
    if (!input) return
    input.style.height = 'auto'
    input.style.height = `${Math.min(input.scrollHeight, 72)}px`
  }

  const send = (suggestion) => {
    const text = (typeof suggestion === 'string' ? suggestion : draft).trim()
    if (!text) return
    const delivered = socketRef.current?.send(text) ?? false
    setMessages((current) => [...current, { text, fromVisitor: true, previewOnly: !delivered }])
    setDraft('')
    requestAnimationFrame(resizeInput)
  }

  const onKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      send()
    }
  }

  const hasVisitorMessage = messages.some((message) => message.fromVisitor)
  let status = 'Offline · not connected'
  if (!name) status = 'Say hi first'
  else if (connected) status = 'Connected live'
  else if (connecting) status = 'Connecting…'
  else if (!CHAT_SOCKET_URL) status = 'Preview · not connected'

  return (
    <div className={`chat${fullscreen ? ' chat--fullscreen' : ''}${name ? '' : ' chat--asking'}`}>
      <header className="chat__header chat__rise">
        <img className="chat__avatar" src={images.profile} alt="Reyhan Septri Asta" width="32" height="32" />
        <div className="chat__who">
          <p className="chat__name">Reyhan</p>
          <p className="chat__status">{status}</p>
        </div>
      </header>

      <div ref={listRef} className="chat__list" role="log" aria-live="polite">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`chat__bubble-row${message.fromVisitor ? ' is-visitor' : ''}`}
            style={{ animationDelay: index < 2 ? `${90 + index * 120}ms` : '0ms' }}
          >
            <div className="chat__bubble">
              <p>{message.text}</p>
              {message.previewOnly && <p className="chat__bubble-note">Preview only · not sent</p>}
            </div>
          </div>
        ))}
      </div>

      {!name && <NamePrompt active={active} onSubmit={submitName} />}

      <div className="chat__composer chat__rise chat__rise--late" inert={!name}>
        {!connected && <p className="chat__preview-note">Preview mode · messages are not delivered</p>}
        {!hasVisitorMessage && <Suggestions onSelected={send} />}
        <div className="chat__input-row">
          <textarea
            ref={inputRef}
            className="chat__input"
            rows={1}
            value={draft}
            placeholder="Write a message…"
            aria-label="Write a message"
            enterKeyHint="send"
            onChange={(event) => {
              setDraft(event.target.value)
              resizeInput()
            }}
            onKeyDown={onKeyDown}
          />
          <button type="button" className="chat__send" aria-label="Send message" title="Send message" onClick={() => send()}>
            <MdArrowUpward size={24} />
          </button>
        </div>
      </div>
    </div>
  )
}
