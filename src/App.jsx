import { useState, useRef, useCallback } from 'react'
import { Client } from '@stomp/stompjs'
import './App.css'

function App() {
  const [wsUrl, setWsUrl] = useState('ws://localhost:30000/ws')
  const [token, setToken] = useState('')
  const [message, setMessage] = useState('Hello from frontend')
  const [status, setStatus] = useState('disconnected') // disconnected, connecting, connected
  const [logs, setLogs] = useState([])

  const stompClientRef = useRef(null)

  const addLog = useCallback((type, message) => {
    const timestamp = new Date().toLocaleTimeString()
    setLogs(prev => [...prev, { timestamp, type, message }])
  }, [])

  const handleConnect = () => {
    if (!token.trim()) {
      addLog('error', 'JWT token is required')
      return
    }

    setStatus('connecting')
    addLog('info', `Connecting to ${wsUrl}...`)

    const client = new Client({
      brokerURL: wsUrl,
      connectHeaders: {
        Authorization: `Bearer ${token}`
      },
      debug: (str) => {
        addLog('info', `[STOMP Debug] ${str}`)
      },
      reconnectDelay: 0,
      heartbeatIncoming: 0,
      heartbeatOutgoing: 0,
      onConnect: () => {
        setStatus('connected')
        addLog('info', 'Connected to WebSocket')

        // Subscribe to private queue
        const subscription = client.subscribe('/user/queue/messages', (message) => {
          addLog('message', `Received: ${message.body}`)
        })

        addLog('info', 'Subscribed to /user/queue/messages')
      },
      onDisconnect: () => {
        setStatus('disconnected')
        addLog('info', 'Disconnected from WebSocket')
      },
      onStompError: (frame) => {
        setStatus('disconnected')
        addLog('error', `STOMP Error: ${frame.headers['message']} - ${frame.body}`)
      },
      onWebSocketError: (event) => {
        setStatus('disconnected')
        addLog('error', `WebSocket Error: ${event.type || 'Unknown error'}`)
      },
      onWebSocketClose: (event) => {
        setStatus('disconnected')
        addLog('info', `WebSocket Closed: code=${event.code}, reason=${event.reason || 'none'}`)
      }
    })

    client.activate()
    stompClientRef.current = client
  }

  const handleDisconnect = () => {
    if (stompClientRef.current) {
      stompClientRef.current.deactivate()
      stompClientRef.current = null
    }
  }

  const handleSend = () => {
    if (!stompClientRef.current || status !== 'connected') {
      addLog('error', 'Not connected. Please connect first.')
      return
    }

    if (!message.trim()) {
      addLog('error', 'Message cannot be empty')
      return
    }

    try {
      stompClientRef.current.publish({
        destination: '/app/chat.test',
        body: message
      })
      addLog('send', `Sent to /app/chat.test: "${message}"`)
    } catch (error) {
      addLog('error', `Send failed: ${error.message}`)
    }
  }

  const handleClearLogs = () => {
    setLogs([])
  }

  return (
    <div className="app">
      <h1>WebSocket/STOMP Test App</h1>

      {/* Connection Settings */}
      <div className="section">
        <div className="section-title">Connection Settings</div>
        <div className="input-group">
          <input
            type="text"
            value={wsUrl}
            onChange={(e) => setWsUrl(e.target.value)}
            placeholder="WebSocket URL"
            disabled={status === 'connected'}
          />
          <textarea
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste your JWT Bearer token here..."
            disabled={status === 'connected'}
          />
        </div>
      </div>

      {/* Connection Controls */}
      <div className="section">
        <div className="section-title">Connection</div>
        <div className="button-group">
          <button
            className="btn-connect"
            onClick={handleConnect}
            disabled={status === 'connected' || status === 'connecting'}
          >
            Connect
          </button>
          <button
            className="btn-disconnect"
            onClick={handleDisconnect}
            disabled={status === 'disconnected'}
          >
            Disconnect
          </button>
        </div>
      </div>

      {/* Connection Status */}
      <div className="section">
        <div className="section-title">Status</div>
        <div className={`status ${status}`}>
          {status === 'connected' && 'Connected'}
          {status === 'connecting' && 'Connecting...'}
          {status === 'disconnected' && 'Disconnected'}
        </div>
      </div>

      {/* Send Message */}
      <div className="section">
        <div className="section-title">Send Message</div>
        <div className="input-group">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message..."
            disabled={status !== 'connected'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && status === 'connected') {
                handleSend()
              }
            }}
          />
          <div className="button-group">
            <button
              className="btn-send"
              onClick={handleSend}
              disabled={status !== 'connected'}
            >
              Send
            </button>
          </div>
        </div>
      </div>

      {/* Log Panel */}
      <div className="section">
        <div className="section-title">
          Log Panel
          <button
            onClick={handleClearLogs}
            style={{
              marginLeft: 'auto',
              padding: '4px 12px',
              fontSize: '12px',
              background: '#666',
              color: 'white'
            }}
          >
            Clear
          </button>
        </div>
        <div className="log-panel">
          {logs.length === 0 && <div className="log-entry" style={{ color: '#858585' }}>No logs yet...</div>}
          {logs.map((log, index) => (
            <div key={index} className="log-entry">
              <span className="log-timestamp">[{log.timestamp}]</span>
              <span className={`log-type-${log.type}`}>[{log.type.toUpperCase()}]</span>
              <span>{log.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default App
