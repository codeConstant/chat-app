import { createContext, useContext, useState, useCallback, useEffect } from 'react'

const ChatContext = createContext(null)

/**
 * Provider for chat application state
 */
export function ChatProvider({
  children,
  currentUserId,
  currentUserName,
  stompUserName,
  stompClient,
  contacts = [],
  selectedContact: externalSelectedContact,
  setSelectedContact: externalSetSelectedContact,
  messages = {},
  getMessages,
  setMessagesForContact,
  unreadCounts = {},
  setUnreadCounts: externalSetUnreadCounts
}) {
  // Use internal state if not provided externally
  const [internalSelectedContact, setInternalSelectedContact] = useState(null)
  const [internalMessages, setInternalMessages] = useState({})
  const [internalUnreadCounts, setInternalUnreadCounts] = useState({})

  const selectedContact = externalSelectedContact !== undefined ? externalSelectedContact : internalSelectedContact
  const setSelectedContact = externalSetSelectedContact || setInternalSelectedContact

  // Clear selected contact if it's no longer in contacts list
  useEffect(() => {
    if (selectedContact && contacts.length > 0) {
      const stillExists = contacts.find(c => c.id === selectedContact.id)
      if (!stillExists) {
        setSelectedContact(null)
      }
    }
  }, [contacts, selectedContact, setSelectedContact])

  // Clear unread count when selecting a contact
  useEffect(() => {
    if (selectedContact) {
      const clearUnread = () => {
        if (externalSetUnreadCounts) {
          externalSetUnreadCounts(prev => ({
            ...prev,
            [selectedContact.id]: 0
          }))
        } else {
          setInternalUnreadCounts(prev => ({
            ...prev,
            [selectedContact.id]: 0
          }))
        }
      }
      clearUnread()
    }
  }, [selectedContact, externalSetUnreadCounts])

  /**
   * Send a message
   */
  const sendMessage = useCallback((recipientId, content) => {
    if (!stompClient || !content.trim()) {
      return false
    }

    // Create optimistic message
    const tempId = `temp-${Date.now()}`
    const optimisticMessage = {
      tempId,
      id: tempId,
      senderId: currentUserName || currentUserId, // Use name if available (matches backend format), otherwise UUID
      recipientId,
      content,
      timestamp: new Date().toISOString(),
      read: false
    }

    // Add optimistic message immediately
    const setMsgs = setMessagesForContact || setInternalMessages
    setMsgs(prev => ({
      ...prev,
      [recipientId]: [...(prev[recipientId] || []), optimisticMessage]
    }))

    // Send via STOMP
    return stompClient('/app/chat.send', {
      recipientId,
      content
    })
  }, [stompClient, currentUserId, currentUserName, setMessagesForContact])

  /**
   * Get messages for a specific contact
   */
  const getMessagesForContact = useCallback((contactId) => {
    if (getMessages) {
      return getMessages(contactId)
    }
    return messages[contactId] || internalMessages[contactId] || []
  }, [getMessages, messages, internalMessages])

  /**
   * Set messages for a contact
   */
  const setMessagesForContactInternal = useCallback((contactId, newMessages) => {
    if (setMessagesForContact) {
      setMessagesForContact(contactId, newMessages)
    } else {
      setInternalMessages(prev => ({
        ...prev,
        [contactId]: newMessages
      }))
    }
  }, [setMessagesForContact])

  const value = {
    contacts,
    currentUserId,
    currentUserName,
    stompUserName,
    selectedContact,
    setSelectedContact,
    messages: messages || internalMessages,
    getMessages: getMessagesForContact,
    setMessagesForContact: setMessagesForContactInternal,
    unreadCounts: unreadCounts || internalUnreadCounts,
    sendMessage
  }

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  )
}

/**
 * Hook to use the chat context
 */
export function useChat() {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider')
  }
  return context
}
