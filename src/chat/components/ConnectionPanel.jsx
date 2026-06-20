import { useState } from 'react'
import { getUserIdFromToken, getUserNameFromToken } from '../utils/jwtHelper'

/**
 * Connection panel for JWT input and WebSocket connection
 */
export function ConnectionPanel({ onConnect, isConnected, isConnecting, status }) {
  const [token, setToken] = useState('')
  const [wsUrl, setWsUrl] = useState('ws://localhost:30000/ws')

  const handleConnectClick = () => {
    const trimmedToken = token.trim()
    if (!trimmedToken) {
      alert('Please enter your JWT token')
      return
    }

    const userId = getUserIdFromToken(trimmedToken)
    const userName = getUserNameFromToken(trimmedToken)

    if (!userId) {
      alert('Invalid JWT token. Could not extract user ID.')
      return
    }

    onConnect(trimmedToken, wsUrl, userId, userName)
  }

  const handleDisconnect = () => {
    window.location.reload() // Simple disconnect - reload the page
  }

  return (
    <div className="chat-connection-panel">
      <div className="chat-connection-card">
        <h2 className="chat-connection-title">Connect to Chat</h2>

        <div className="chat-form-group">
          <label htmlFor="ws-url">WebSocket URL</label>
          <input
            id="ws-url"
            type="text"
            value={wsUrl}
            onChange={(e) => setWsUrl(e.target.value)}
            placeholder="ws://localhost:30000/ws"
            disabled={isConnected}
            className="chat-input"
          />
        </div>

        <div className="chat-form-group">
          <label htmlFor="jwt-token">JWT Token</label>
          <textarea
            id="jwt-token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste your JWT Bearer token here..."
            disabled={isConnected}
            className="chat-textarea"
            rows={4}
          />
        </div>

        <div className="chat-status-row">
          <div className={`chat-status ${status}`}>
            {status === 'connected' && 'Connected'}
            {status === 'connecting' && 'Connecting...'}
            {status === 'disconnected' && 'Disconnected'}
          </div>
        </div>

        <div className="chat-button-group">
          {!isConnected ? (
            <button
              onClick={handleConnectClick}
              disabled={isConnecting || !token.trim()}
              className="chat-btn chat-btn-primary"
            >
              {isConnecting ? 'Connecting...' : 'Connect'}
            </button>
          ) : (
            <button
              onClick={handleDisconnect}
              className="chat-btn chat-btn-danger"
            >
              Disconnect
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
