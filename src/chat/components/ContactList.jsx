import { useChat } from '../context/ChatContext'

/**
 * Contact list sidebar component
 * Shows empty state when no contacts are available
 */
export function ContactList({ loading = false, error = null, onRefresh }) {
  const { contacts, selectedContact, setSelectedContact, unreadCounts, currentUserId } = useChat()

  const isEmpty = contacts.length === 0

  return (
    <div className="chat-contact-list">
      <div className="chat-contact-header">
        <div className="chat-contact-header-row">
          <h3>Messages</h3>
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="chat-refresh-btn"
              title="Refresh contacts"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={loading ? 'chat-spinning' : ''}
              >
                <path d="M23 4v6h-6" />
                <path d="M1 20v-6h6" />
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
              </svg>
            </button>
          )}
        </div>
        <div className="chat-user-info">
          <span className="chat-user-label">You:</span>
          <span className="chat-user-id">{currentUserId}</span>
        </div>
      </div>

      <div className="chat-contacts">
        {loading && (
          <div className="chat-contacts-loading">
            <div className="chat-loading-spinner" />
            <p>Loading contacts...</p>
          </div>
        )}

        {!loading && error && (
          <div className="chat-contacts-error">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p>Failed to load contacts</p>
            <span className="chat-error-text">{error}</span>
            {onRefresh && (
              <button onClick={onRefresh} className="chat-retry-btn">
                Try Again
              </button>
            )}
          </div>
        )}

        {!loading && !error && isEmpty && (
          <div className="chat-contacts-empty">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <p>No contacts available</p>
            <span className="chat-empty-text">
              Contacts will appear here when they become available
            </span>
          </div>
        )}

        {!loading && !error && !isEmpty && contacts.map((contact) => {
          const isSelected = selectedContact?.id === contact.id
          const unreadCount = unreadCounts[contact.id] || 0
          const initials = contact.name
            ? contact.name.substring(0, 2).toUpperCase()
            : (contact.id || '?').substring(0, 2).toUpperCase()

          return (
            <button
              key={contact.id}
              onClick={() => setSelectedContact(contact)}
              className={`chat-contact-item ${isSelected ? 'selected' : ''}`}
            >
              <div className="chat-contact-avatar">
                {contact.avatar ? (
                  <img src={contact.avatar} alt={contact.name} className="chat-avatar-image" />
                ) : (
                  initials
                )}
                {contact.online && <span className="chat-online-indicator" />}
              </div>
              <div className="chat-contact-info">
                <div className="chat-contact-name-row">
                  <span className="chat-contact-name">{contact.name || contact.id}</span>
                  {unreadCount > 0 && (
                    <span className="chat-unread-badge">{unreadCount}</span>
                  )}
                </div>
                <span className="chat-contact-id">{contact.id}</span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
