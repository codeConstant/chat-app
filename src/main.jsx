import React, { useState } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { ChatApp } from './chat/ChatApp.jsx'
import './App.css'
import './chat/ChatApp.css'

// Root component with navigation
function Root() {
  const [view, setView] = useState('chat') // 'test' or 'chat'

  return (
    <>
      {/* Navigation Bar */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        background: '#1a1a1a',
        padding: '8px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
      }}>
        <span style={{
          color: '#fff',
          fontSize: '14px',
          fontWeight: '600',
          marginRight: '8px'
        }}>
          View:
        </span>
        <button
          onClick={() => setView('chat')}
          style={{
            padding: '6px 16px',
            border: 'none',
            borderRadius: '6px',
            fontSize: '13px',
            fontWeight: '500',
            cursor: 'pointer',
            background: view === 'chat' ? '#3b82f6' : '#333',
            color: '#fff',
            transition: 'background 0.2s'
          }}
        >
          Chat Interface
        </button>
        <button
          onClick={() => setView('test')}
          style={{
            padding: '6px 16px',
            border: 'none',
            borderRadius: '6px',
            fontSize: '13px',
            fontWeight: '500',
            cursor: 'pointer',
            background: view === 'test' ? '#3b82f6' : '#333',
            color: '#fff',
            transition: 'background 0.2s'
          }}
        >
          Test Connection (Original)
        </button>
      </div>

      {/* View Container */}
      <div style={{ marginTop: '48px' }}>
        {view === 'chat' ? <ChatApp /> : <App />}
      </div>
    </>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
)
