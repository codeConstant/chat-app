import { useEffect, useState, useRef } from 'react'
import { useChat } from '../context/ChatContext'
import { useChatHistory } from '../hooks/useChatHistory'
import { MessageList } from './MessageList'
import { MessageInput } from './MessageInput'

/**
 * Main chat window component
 */
export function ChatWindow({ token }) {
  const { selectedContact, currentUserId, getMessages, setMessagesForContact, sendMessage, messages } = useChat()
  const { fetchHistory, loading } = useChatHistory(token)
  const [localMessages, setLocalMessages] = useState([])

  // Track the last fetched contact to avoid duplicate calls
  const lastFetchedContactRef = useRef(null)

  // Update local messages when context messages change
  useEffect(() => {
    if (selectedContact) {
      const contactMessages = messages[selectedContact.id] || []
      setLocalMessages(contactMessages)
    } else {
      setLocalMessages([])
    }
  }, [selectedContact, messages])

  // Fetch history when contact is selected (only once per contact)
  useEffect(() => {
    if (selectedContact && selectedContact.id !== lastFetchedContactRef.current) {
      console.log('Fetching chat history for:', selectedContact.id)

      // Check if we already have cached messages
      const cachedMessages = messages[selectedContact.id] || []

      if (cachedMessages.length > 0) {
        setLocalMessages(cachedMessages)
        console.log('Using cached messages:', cachedMessages.length)
      }

      // Fetch fresh history from server
      fetchHistory(selectedContact.id).then((result) => {
        console.log('Fetched history from server:', result.messages.length, 'messages')
        setMessagesForContact(selectedContact.id, result.messages)
        setLocalMessages(result.messages)
        lastFetchedContactRef.current = selectedContact.id
      }).catch((err) => {
        console.error('Failed to fetch chat history:', err)
      })
    }
  }, [selectedContact?.id]) // Only depend on selectedContact.id, not functions

  const handleSendMessage = (content) => {
    if (selectedContact) {
      sendMessage(selectedContact.id, content)
    }
  }

  if (!selectedContact) {
    return (
      <div className="chat-window-empty">
        <div className="chat-empty-state">
          <svg
            width="64"
            height="64"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <h3>Select a conversation</h3>
          <p>Choose a contact from the list to start messaging</p>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="chat-header-avatar">
          {selectedContact.name.charAt(0).toUpperCase()}
          {selectedContact.online && <span className="chat-online-indicator" />}
        </div>
        <div className="chat-header-info">
          <h3 className="chat-header-name">{selectedContact.name}</h3>
          <span className="chat-header-status">
            {selectedContact.online ? 'Online' : 'Offline'}
          </span>
        </div>
      </div>

      <MessageList messages={localMessages} loading={loading} />

      <MessageInput
        onSend={handleSendMessage}
        disabled={!selectedContact}
      />
    </div>
  )
}
