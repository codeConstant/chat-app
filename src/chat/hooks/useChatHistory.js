import { useState, useCallback } from 'react'

/**
 * Hook for fetching chat history from REST API
 * @param {string} token - JWT token for authentication
 * @returns {object} - History state and fetch function
 */
export function useChatHistory(token) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  /**
   * Fetch chat history for a specific recipient
   * @param {string} recipientId - ID of the recipient/user
   * @param {number} page - Page number (default 0)
   * @param {number} size - Page size (default 50)
   * @returns {Promise<Array>} - Array of ChatMessage objects (reversed to show oldest first)
   */
  const fetchHistory = useCallback(async (recipientId, page = 0, size = 50) => {
    if (!token) {
      setError('No authentication token available')
      return []
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(
        `/api/chats/history/${recipientId}?page=${page}&size=${size}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      // Backend returns messages sorted DESC (newest first)
      // Reverse to show oldest first in chat UI
      const messages = data.content || []

      return {
        messages: messages.reverse(),
        totalPages: data.totalPages || 0,
        totalElements: data.totalElements || 0,
        currentPage: data.number || 0
      }
    } catch (err) {
      setError(err.message)
      console.error('Failed to fetch chat history:', err)
      return {
        messages: [],
        totalPages: 0,
        totalElements: 0,
        currentPage: 0
      }
    } finally {
      setLoading(false)
    }
  }, [token])

  return {
    fetchHistory,
    loading,
    error
  }
}
