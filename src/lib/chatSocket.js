/**
 * Visitor-side transport for the phone chat. Configure with VITE_CHAT_WS_URL.
 * Outgoing: {type: hello, sessionId, name} once connected, then
 *           {type: message, sessionId, sender: visitor, text}.
 * Incoming: {type: message, sessionId, sender: owner, text}.
 */
export class PhoneChatSocket {
  constructor({ url, name = '', onMessage, onConnectionChanged }) {
    this.url = url
    this.name = name
    this.onMessage = onMessage
    this.onConnectionChanged = onConnectionChanged
    this.sessionId = `${Date.now().toString(36)}-${Math.floor(Math.random() * 2 ** 32).toString(36)}`
    this.socket = null
    this.connected = false
    this.disposed = false
  }

  connect() {
    let uri
    try {
      uri = new URL(this.url)
    } catch {
      uri = null
    }
    if (!uri || !['ws:', 'wss:'].includes(uri.protocol) || !uri.host) {
      this.onConnectionChanged(false)
      return
    }
    try {
      const socket = new WebSocket(uri)
      this.socket = socket
      socket.addEventListener('open', () => {
        if (this.disposed) {
          socket.close()
          return
        }
        this.connected = true
        // Introduce the visitor so the owner app can show who is chatting.
        if (this.name) {
          socket.send(JSON.stringify({ type: 'hello', sessionId: this.sessionId, name: this.name }))
        }
        this.onConnectionChanged(true)
      })
      socket.addEventListener('message', (event) => this.handleFrame(event.data))
      socket.addEventListener('error', () => this.markDisconnected())
      socket.addEventListener('close', () => this.markDisconnected())
    } catch {
      this.markDisconnected()
    }
  }

  send(text) {
    if (!this.connected || !this.socket) return false
    try {
      this.socket.send(
        JSON.stringify({ type: 'message', sessionId: this.sessionId, sender: 'visitor', text }),
      )
      return true
    } catch {
      this.markDisconnected()
      return false
    }
  }

  handleFrame(frame) {
    if (this.disposed || typeof frame !== 'string') return
    let data
    try {
      data = JSON.parse(frame)
    } catch {
      return // Ignore frames outside the message protocol.
    }
    if (!data || typeof data !== 'object') return
    if (data.type !== 'message' || data.sender !== 'owner' || data.sessionId !== this.sessionId) return
    if (typeof data.text === 'string' && data.text.trim()) this.onMessage(data.text.trim())
  }

  markDisconnected() {
    if (this.disposed) return
    this.connected = false
    this.onConnectionChanged(false)
  }

  dispose() {
    this.disposed = true
    this.socket?.close()
  }
}
