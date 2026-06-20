import { useRef, useState, useCallback, useEffect } from 'react'
import { Client } from '@stomp/stompjs'

/**
 * Hook for managing STOMP WebSocket connection
 * @param {string} wsUrl - WebSocket URL
 * @param {string} token - JWT token for authentication
 * @param {function} onMessageReceived - Callback when message is received
 * @returns {object} - STOMP client state and methods
 */
export function useStompClient(wsUrl, token, onMessageReceived) {
  const stompClientRef = useRef(null)
  const [status, setStatus] = useState('disconnected') // disconnected, connecting, connected
  const [error, setError] = useState(null)

  const connect = useCallback(() => {
    if (!token || !wsUrl) {
      setError('Token and WebSocket URL are required')
      return false
    }

    setStatus('connecting')
    setError(null)

    const client = new Client({
      brokerURL: wsUrl,
      connectHeaders: {
        Authorization: `Bearer ${token}`
      },
      debug: (str) => {
        console.log('[STOMP Debug]', str)
      },
      reconnectDelay: 0,
      heartbeatIncoming: 0,
      heartbeatOutgoing: 0,
      onConnect: () => {
        setStatus('connected')
        console.log('Connected to WebSocket')

        // Subscribe to user's private queue for messages
        client.subscribe('/user/queue/messages', (message) => {
          try {
            const parsedMessage = JSON.parse(message.body)
            onMessageReceived(parsedMessage)
          } catch (err) {
            console.error('Failed to parse message:', err)
          }
        })

        console.log('Subscribed to /user/queue/messages')
      },
      onDisconnect: () => {
        setStatus('disconnected')
        console.log('Disconnected from WebSocket')
      },
      onStompError: (frame) => {
        setStatus('disconnected')
        setError(`STOMP Error: ${frame.headers['message']}`)
        console.error('STOMP Error:', frame)
      },
      onWebSocketError: (event) => {
        setStatus('disconnected')
        setError(`WebSocket Error: ${event.type || 'Unknown error'}`)
        console.error('WebSocket Error:', event)
      },
      onWebSocketClose: (event) => {
        setStatus('disconnected')
        console.log('WebSocket Closed:', event.code, event.reason)
      }
    })

    client.activate()
    stompClientRef.current = client
    return true
  }, [wsUrl, token, onMessageReceived])

  const disconnect = useCallback(() => {
    if (stompClientRef.current) {
      stompClientRef.current.deactivate()
      stompClientRef.current = null
    }
  }, [])

  const sendMessage = useCallback((destination, payload) => {
    if (stompClientRef.current && status === 'connected') {
      stompClientRef.current.publish({
        destination,
        body: JSON.stringify(payload)
      })
      return true
    }
    return false
  }, [status])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect()
    }
  }, [disconnect])

  return {
    status,
    error,
    connect,
    disconnect,
    sendMessage,
    isConnected: status === 'connected',
    client: stompClientRef.current // Expose raw client for additional subscriptions
  }
}
