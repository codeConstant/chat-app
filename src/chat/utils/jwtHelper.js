/**
 * Decode JWT payload to extract user information
 * @param {string} token - JWT token
 * @returns {object|null} - Decoded payload or null if invalid
 */
export function decodeJWT(token) {
  try {
    // JWT format: header.payload.signature
    const parts = token.split('.')
    if (parts.length !== 3) {
      return null
    }

    // Decode payload (base64url encoded)
    const payload = parts[1]
    // Add padding if needed for base64 decoding
    const paddedPayload = payload + '='.repeat((4 - payload.length % 4) % 4)
    const decoded = atob(paddedPayload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(decoded)
  } catch (error) {
    console.error('Failed to decode JWT:', error)
    return null
  }
}

/**
 * Extract user ID from JWT token
 * @param {string} token - JWT token
 * @returns {string|null} - User ID or null if not found
 */
export function getUserIdFromToken(token) {
  const payload = decodeJWT(token)
  // Common claims for user ID: sub, userId, user_id, id
  return payload?.sub || payload?.userId || payload?.user_id || payload?.id || null
}

/**
 * Check if token is expired
 * @param {string} token - JWT token
 * @returns {boolean} - True if token is expired or invalid
 */
export function isTokenExpired(token) {
  const payload = decodeJWT(token)
  if (!payload || !payload.exp) {
    return true
  }
  // exp is in seconds since epoch
  return payload.exp * 1000 < Date.now()
}

/**
 * Extract user name from JWT token
 * @param {string} token - JWT token
 * @returns {string|null} - User name or null if not found
 */
export function getUserNameFromToken(token) {
  const payload = decodeJWT(token)
  return payload?.name || payload?.preferred_username || payload?.username || null
}
