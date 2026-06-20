import { useEffect, useRef } from 'react'
import { useChat } from '../context/ChatContext'

/**
 * Format timestamp for display
 */
function formatTime(isoString) {
  const date = new Date(isoString)
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()

  const time = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })

  if (isToday) {
    return time
  }

  const dateStr = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })

  return `${dateStr}, ${time}`
}

/**
 * Message list component displaying chat messages
 */
export function MessageList({ messages, loading }) {
  const { currentUserId, currentUserName, stompUserName } = useChat()
  const messagesEndRef = useRef(null)
  const messagesContainerRef = useRef(null)

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? 'smooth' : 'auto'
    })
  }

  useEffect(() => {
    scrollToBottom(true)
  }, [messages])

  // Initial scroll without animation when loading history
  useEffect(() => {
    if (!loading && messages.length > 0) {
      scrollToBottom(false)
    }
  }, [loading, messages.length])

  if (loading) {
    return (
      <div className="chat-messages-loading">
        <div className="chat-loading-spinner" />
        <p>Loading messages...</p>
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <div className="chat-messages-empty">
        <p>No messages yet. Start the conversation!</p>
      </div>
    )
  }

  // Group messages by date for better UX
  const groupedMessages = []
  let lastDate = null

  messages.forEach((message) => {
    const msgDate = new Date(message.timestamp).toDateString()
    if (msgDate !== lastDate) {
      groupedMessages.push({ type: 'date', date: msgDate })
      lastDate = msgDate
    }
    groupedMessages.push({ type: 'message', data: message })
  })

  return (
    <div className="chat-message-list" ref={messagesContainerRef}>
      {groupedMessages.map((item, index) => {
        if (item.type === 'date') {
          const displayDate = new Date(item.date).toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric'
          })
          return (
            <div key={`date-${index}`} className="chat-date-divider">
              {displayDate}
            </div>
          )
        }

        const message = item.data
        // Check if message is from current user (try multiple ID formats)
        const isOwn = Boolean(
          message.tempId?.startsWith('temp-') || // Optimistic messages are always ours
          message.senderId === currentUserId || // UUID match
          message.senderId === currentUserName || // Name from JWT (matches backend's senderId!)
          message.senderId === stompUserName // STOMP user-name (phone number) match
        )
        const isPending = message.tempId?.startsWith('temp-')

        return (
          <div
            key={message.tempId || message.id}
            className={`chat-message ${isOwn ? 'own' : 'other'} ${isPending ? 'pending' : ''}`}
          >
            <div className="chat-message-content">
              <div className="chat-message-text">
                {message.content}
              </div>
              <div className="chat-message-meta">
                <span className="chat-message-time">
                  {formatTime(message.timestamp)}
                </span>
                {isOwn && (
                  <span className={`chat-message-status ${isPending ? 'pending' : 'sent'}`}>
                    {isPending ? 'Sending...' : 'Sent'}
                  </span>
                )}
              </div>
            </div>
          </div>
        )
      })}
      <div ref={messagesEndRef} />
    </div>
  )
}
