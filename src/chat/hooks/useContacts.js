import { useState, useCallback, useEffect } from 'react'

/**
 * Hook for fetching contacts/users from the backend
 * @param {string} token - JWT token for authentication
 * @returns {object} - Contacts state and fetch function
 */
export function useContacts(token) {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  /**
   * Fetch contacts from the backend
   * Adjust the endpoint based on your actual API
   */
  const fetchContacts = useCallback(async () => {
    if (!token) {
      setError('No authentication token available')
      return []
    }

    setLoading(true)
    setError(null)

    try {
      // Try multiple possible endpoints for fetching contacts/users
      const possibleEndpoints = [
        'http://localhost:30000/api/users/contacts',
        'http://localhost:30000/api/chats/contacts',
        'http://localhost:30000/api/contacts',
        'http://localhost:30000/api/users'
      ]

      let data = null
      let lastError = null

      for (const endpoint of possibleEndpoints) {
        try {
          const response = await fetch(endpoint, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          })

          if (response.ok) {
            const result = await response.json()
            // Handle different response formats
            if (Array.isArray(result)) {
              data = result
            } else if (result.content && Array.isArray(result.content)) {
              // Spring Data Page format
              data = result.content
            } else if (result.data && Array.isArray(result.data)) {
              data = result.data
            } else if (result.contacts && Array.isArray(result.contacts)) {
              data = result.contacts
            } else if (result.users && Array.isArray(result.users)) {
              data = result.users
            }

            if (data && data.length > 0) {
              console.log(`Successfully fetched ${data.length} contacts from ${endpoint}`)
              break
            }
          }
        } catch (err) {
          lastError = err
          continue
        }
      }

      if (data && data.length > 0) {
        // Normalize contact data structure
        const normalizedContacts = data.map(user => ({
          id: user.id || user.userId || user._id,
          name: user.name || user.username || user.displayName || user.email || user.id || 'Unknown',
          online: user.online ?? user.isOnline ?? false,
          avatar: user.avatar || user.profileImage || null
        }))
        setContacts(normalizedContacts)
        return normalizedContacts
      } else {
        setContacts([])
        if (lastError) {
          setError(lastError.message)
        }
        return []
      }
    } catch (err) {
      setError(err.message)
      console.error('Failed to fetch contacts:', err)
      setContacts([])
      return []
    } finally {
      setLoading(false)
    }
  }, [token])

  // Auto-fetch contacts when token changes
  useEffect(() => {
    if (token) {
      fetchContacts()
    } else {
      setContacts([])
    }
  }, [token, fetchContacts])

  /**
   * Refresh contacts
   */
  const refresh = useCallback(() => {
    return fetchContacts()
  }, [fetchContacts])

  return {
    contacts,
    loading,
    error,
    fetchContacts: refresh
  }
}
