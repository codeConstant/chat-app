import { useState, useCallback, useEffect } from 'react'

/**
 * Hook for fetching and managing online users
 * Combines REST API for initial list + WebSocket for real-time updates
 * @param {string} token - JWT token for authentication
 * @param {string} currentUserId - Current logged-in user ID
 * @param {function} subscribe - Function to subscribe to WebSocket topic
 * @returns {object} - Online users state
 */
export function useOnlineUsers(token, currentUserId, subscribe) {
  const [onlineUsers, setOnlineUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  /**
   * Fetch initial online users from REST API
   */
  const fetchOnlineUsers = useCallback(async () => {
    if (!token) {
      setError('No authentication token available')
      return []
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('http://localhost:30000/api/chats/users/online', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      // Expecting array of user IDs: ["user-id-1", "user-id-2"]
      if (Array.isArray(data)) {
        // Filter out current user
        const filteredUsers = data.filter(id => id !== currentUserId)
        setOnlineUsers(filteredUsers)
        return filteredUsers
      } else {
        throw new Error('Invalid response format: expected array')
      }
    } catch (err) {
      setError(err.message)
      console.error('Failed to fetch online users:', err)
      setOnlineUsers([])
      return []
    } finally {
      setLoading(false)
    }
  }, [token, currentUserId])

  /**
   * Handle WebSocket message with updated online users list
   */
  const handleOnlineUsersUpdate = useCallback((message) => {
    try {
      let data
      if (typeof message === 'string') {
        data = JSON.parse(message)
      } else {
        data = message
      }

      // Expecting array of user IDs: ["user-id-1", "user-id-2"]
      if (Array.isArray(data)) {
        // Filter out current user
        const filteredUsers = data.filter(id => id !== currentUserId)
        setOnlineUsers(filteredUsers)
        console.log('Online users updated:', filteredUsers)
      }
    } catch (err) {
      console.error('Failed to parse online users update:', err)
    }
  }, [currentUserId])

  /**
   * Convert online user IDs to contact objects
   */
  const getContacts = useCallback(() => {
    return onlineUsers.map(userId => ({
      id: userId,
      name: userId, // Using user ID as name since backend only sends IDs
      online: true
    }))
  }, [onlineUsers])

  return {
    onlineUsers,
    contacts: getContacts(),
    loading,
    error,
    fetchOnlineUsers,
    handleOnlineUsersUpdate
  }
}
