import { useState, useCallback, useEffect, useRef } from 'react'
import { Client } from '@stomp/stompjs'
import { ChatProvider } from './context/ChatContext'
import { ConnectionPanel } from './components/ConnectionPanel'
import { ContactList } from './components/ContactList'
import { ChatWindow } from './components/ChatWindow'

/**
 * Main chat application
 */
export function ChatApp() {
  const [token, setToken] = useState(null)
  const [wsUrl, setWsUrl] = useState('ws://localhost:30000/ws')
  const [currentUserId, setCurrentUserId] = useState(null)
  const [currentUserName, setCurrentUserName] = useState(null) // Store user name from JWT
  const [stompUserName, setStompUserName] = useState(null) // Store STOMP user-name for filtering
  const [status, setStatus] = useState('disconnected')
  const [contacts, setContacts] = useState([])
  const [messages, setMessages] = useState({})
  const [unreadCounts, setUnreadCounts] = useState({})
  const [selectedContact, setSelectedContact] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Use ref to store the current STOMP client and extracted user-name
  const stompClientRef = useRef(null)
  const extractedUserNameRef = useRef(null)

  /**
   * Fetch online users from REST API
   */
  const fetchOnlineUsers = useCallback(async (authToken, currentStompUserName) => {
    if (!authToken) {
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/chats/users/online', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      // Expecting array of user IDs: ["user-id-1", "user-id-2"]
      if (Array.isArray(data)) {
        // Filter out current user using STOMP user-name
        const filteredUsers = data.filter(id => String(id) !== String(currentStompUserName))

        // Convert to contact objects
        const contactObjects = filteredUsers.map(userId => ({
          id: userId,
          name: userId,
          online: true
        }))

        setContacts(contactObjects)
      } else {
        setError('Invalid response format from server')
      }
    } catch (err) {
      console.error('Failed to fetch online users:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  /**
   * Handle online users update from WebSocket
   */
  const handleOnlineUsersUpdate = useCallback((data, currentStompUserName) => {
    let parsedData
    if (typeof data === 'string') {
      try {
        parsedData = JSON.parse(data)
      } catch (e) {
        console.error('Failed to parse WebSocket data:', e)
        return
      }
    } else {
      parsedData = data
    }

    if (Array.isArray(parsedData)) {
      // Filter out current user using STOMP user-name
      const filteredUsers = parsedData.filter(id => String(id) !== String(currentStompUserName))

      const contactObjects = filteredUsers.map(userId => ({
        id: userId,
        name: userId,
        online: true
      }))

      setContacts(contactObjects)
    }
  }, [])

  /**
   * Connect to WebSocket
   */
  const handleConnect = useCallback((jwtToken, url, userId, userName) => {
    setToken(jwtToken)
    setWsUrl(url)
    setCurrentUserId(userId)
    setCurrentUserName(userName)
    setStatus('connecting')
    extractedUserNameRef.current = null // Reset

    const client = new Client({
      brokerURL: url,
      connectHeaders: {
        Authorization: `Bearer ${jwtToken}`
      },
      debug: (str) => {
        // Extract user-name from STOMP CONNECTED response
        if (str.includes('user-name:')) {
          const match = str.match(/user-name:([^\r\n]+)/)
          if (match && match[1]) {
            const userName = match[1].trim()
            extractedUserNameRef.current = userName
            setStompUserName(userName)
          }
        }
      },
      reconnectDelay: 0,
      heartbeatIncoming: 0,
      heartbeatOutgoing: 0,
      onConnect: () => {
        setStatus('connected')

        // Subscribe to user's private queue for chat messages
        client.subscribe('/user/queue/messages', (message) => {
          try {
            const parsedMessage = JSON.parse(message.body)
            const { senderId, recipientId } = parsedMessage

            // Determine which user ID to use for storing this message
            let otherUserId

            // Check if senderId matches current user (by UUID or STOMP user-name)
            if (senderId === userId || senderId === extractedUserNameRef.current) {
              otherUserId = recipientId
            } else if (recipientId === userId || recipientId === extractedUserNameRef.current) {
              otherUserId = senderId
            } else {
              // Fallback: use whichever is not the current user
              otherUserId = senderId
            }

            setMessages(prev => {
              const updated = {
                ...prev,
                [otherUserId]: [...(prev[otherUserId] || []), parsedMessage]
              }

              // WORKAROUND: Also store under contact ID if they're different
              // This handles cases where backend uses names but contacts use phone numbers/IDs
              const possibleContactIds = [senderId, recipientId, userId, extractedUserNameRef.current]
              possibleContactIds.forEach(id => {
                if (id && id !== otherUserId) {
                  updated[id] = [...(updated[id] || []), parsedMessage]
                }
              })

              return updated
            })

            // Increment unread if not currently viewing this chat
            setSelectedContact(prevSelected => {
              if (prevSelected?.id !== otherUserId) {
                setUnreadCounts(prev => ({
                  ...prev,
                  [otherUserId]: (prev[otherUserId] || 0) + 1
                }))
              }
              return prevSelected
            })
          } catch (err) {
            console.error('Failed to parse chat message:', err)
          }
        })

        // Subscribe to global online users topic for presence updates
        client.subscribe('/topic/online-users', (message) => {
          try {
            const data = JSON.parse(message.body)
            handleOnlineUsersUpdate(data, extractedUserNameRef.current)
          } catch (err) {
            console.error('Failed to parse online users update:', err)
          }
        })

        // Fetch initial online users
        setTimeout(() => {
          fetchOnlineUsers(jwtToken, extractedUserNameRef.current)
        }, 100)
      },
      onDisconnect: () => {
        setStatus('disconnected')
        setContacts([])
        setStompUserName(null)
        extractedUserNameRef.current = null
      },
      onStompError: (frame) => {
        setStatus('disconnected')
        setError(`STOMP Error: ${frame.headers['message']}`)
      },
      onWebSocketError: (event) => {
        setStatus('disconnected')
        setError(`WebSocket Error`)
      },
      onWebSocketClose: (event) => {
        setStatus('disconnected')
      }
    })

    client.activate()
    stompClientRef.current = client
  }, [fetchOnlineUsers, handleOnlineUsersUpdate])

  /**
   * Send message
   */
  /**
   * Send message
   */
  const sendMessage = useCallback((destination, payload) => {
    const client = stompClientRef.current
    if (client && status === 'connected') {
      client.publish({
        destination,
        body: JSON.stringify(payload)
      })
      return true
    }
    return false
  }, [status])

  /**
   * Get messages for a contact
   */
  const getMessages = useCallback((contactId) => {
    return messages[contactId] || []
  }, [messages])

  /**
   * Set messages for a contact (from history fetch)
   */
  const setMessagesForContact = useCallback((contactId, newMessages) => {
    setMessages(prev => ({
      ...prev,
      [contactId]: newMessages
    }))
  }, [])

  /**
   * Set unread counts
   */
  const setUnreadCountsInternal = useCallback((updater) => {
    setUnreadCounts(updater)
  }, [])

  // If not connected, show connection panel
  if (!token || !currentUserId) {
    return (
      <ConnectionPanel
        onConnect={handleConnect}
        isConnected={status === 'connected'}
        isConnecting={status === 'connecting'}
        status={status}
      />
    )
  }

  return (
    <ChatProvider
      currentUserId={currentUserId}
      currentUserName={currentUserName}
      stompUserName={stompUserName}
      stompClient={sendMessage}
      contacts={contacts}
      selectedContact={selectedContact}
      setSelectedContact={setSelectedContact}
      messages={messages}
      getMessages={getMessages}
      setMessagesForContact={setMessagesForContact}
      unreadCounts={unreadCounts}
      setUnreadCounts={setUnreadCountsInternal}
    >
      <div className="chat-app">
        <ContactList
          loading={loading}
          error={error}
          onRefresh={() => fetchOnlineUsers(token, extractedUserNameRef.current)}
        />
        <ChatWindow token={token} />
      </div>
    </ChatProvider>
  )
}
