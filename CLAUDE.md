# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **one-to-one real-time chat application** built with React and Vite. It connects to a Spring Boot backend via WebSocket (STOMP protocol) with JWT authentication.

## Commands

```bash
# Install dependencies
npm install

# Start development server (runs on http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Architecture

### Tech Stack
- **Frontend**: React 18 + Vite
- **WebSocket**: `@stomp/stompjs` for STOMP over WebSocket
- **Backend**: Spring Boot 4.0.2, Java 25, MongoDB
- **Auth**: JWT Bearer tokens

### Application Structure

The app has **two views** (toggle via navigation bar):
1. **Chat Interface** - Full-featured chat application (new)
2. **Test Connection** - Original minimal test UI (preserved in `src/App.jsx`)

### Chat Application File Structure
```
src/chat/
├── ChatApp.jsx              # Main chat entry point
├── ChatApp.css              # Chat styles (WhatsApp-like UI)
├── utils/
│   └── jwtHelper.js         # JWT decoding (extract userId, userName)
├── hooks/
│   ├── useStompClient.js    # STOMP WebSocket connection hook
│   ├── useChatHistory.js    # REST API for chat history
│   ├── useContacts.js       # Fetches contacts from backend (tries multiple endpoints, normalizes data)
│   └── useOnlineUsers.js    # (deprecated - online user logic integrated in ChatApp.jsx)
├── context/
│   └── ChatContext.jsx      # Global state management
└── components/
    ├── ConnectionPanel.jsx  # JWT input & connection UI
    ├── ContactList.jsx      # Sidebar with online users
    ├── ChatWindow.jsx       # Main chat area
    ├── MessageList.jsx      # Message display (left/right alignment)
    └── MessageInput.jsx     # Message input with send button
```

## API Endpoints

### WebSocket (STOMP)
- **WebSocket URL**: `ws://localhost:30000/ws`
- **Send Message**: `/app/chat.send` with payload `{recipientId, content}`
- **Receive Messages**: `/user/queue/messages` (personal queue)
- **Online Users**: `/topic/online-users` (global topic for presence updates)

### REST API (proxied via Vite)
- **Chat History**: `GET /api/chats/history/{recipientId}?page=0&size=50`
- **Online Users**: `GET /api/chats/users/online` (returns array of user IDs)

## Data Model

```typescript
interface ChatMessage {
  id: string;
  chatRoomId: string;
  senderId: string;        // User name (e.g., "Samsul Arefn")
  recipientId: string;     // User name or contact ID
  content: string;
  timestamp: string;       // ISO-8601 format
  read: boolean;
}
```

## Key Implementation Details

### User Identification
The backend uses **multiple ID formats**:
- **JWT `sub`**: UUID format (`23fd8e43-df29-4632-a65d-a4c861d2f765`)
- **JWT `name`**: Full name (`"Samusul Arefn"`) - used in messages
- **STOMP `user-name`**: Phone number (`+8801912628475`) - used for filtering
- **MongoDB IDs**: ObjectId format (`61b2280e9288ab637fb0dac9`)

**Important**: The code extracts all three identifiers:
1. `currentUserId` - JWT UUID
2. `currentUserName` - JWT name (matches backend's `senderId` in messages)
3. `stompUserName` - From STOMP CONNECTED response (for filtering online users)

### STOMP Connection Flow
1. User pastes JWT token → decode to extract `userId` and `userName`
2. Connect to WebSocket with Bearer token
3. Extract `user-name` from STOMP CONNECTED response
4. Subscribe to `/user/queue/messages` (personal messages)
5. Subscribe to `/topic/online-users` (presence updates)
6. Fetch initial online users from REST API (filter out self using `stompUserName`)

### Message Sending Flow
1. User types message → create optimistic message with `tempId`
2. Add to UI immediately (right-aligned, blue bubble)
3. Send via STOMP to `/app/chat.send` with `{recipientId, content}`
4. Backend broadcasts to `/user/queue/messages`
5. Replace optimistic message with real message when received

### Chat History Fetching
1. Click on contact → call `/api/chats/history/{recipientId}?page=0&size=50`
2. Backend returns `content` array sorted DESC (newest first)
3. **Reverse array** to show oldest first in UI
4. Store in context under contact ID
5. Render in MessageList component

### Online Users Management
- **Initial fetch**: REST API `/api/chats/users/online`
- **Real-time updates**: `/topic/online-users` WebSocket topic
- **Filter current user**: Use `stompUserName` (phone number) for comparison
- **Contact list**: Shows only other users (self is filtered out)

### Message Alignment (WhatsApp-style)
```javascript
// MessageList.jsx - determine if message is from current user
isOwn = Boolean(
  message.tempId?.startsWith('temp-') ||    // Optimistic = ours
  message.senderId === currentUserId ||       // UUID match
  message.senderId === currentUserName ||     // Name match (key!)
  message.senderId === stompUserName          // Phone match
)
```

- **Own messages**: Right-aligned, blue background
- **Other messages**: Left-aligned, white background

## Development Notes

### CORS Configuration
Vite proxy forwards `/api/*` requests to `http://localhost:30000` to avoid CORS issues:

```javascript
// vite.config.js
proxy: {
  '/api': {
    target: 'http://localhost:30000',
    changeOrigin: true
  }
}
```

### React Hooks Used
- `useState` - Component state
- `useRef` - Persistent references (STOMP client, extracted values)
- `useCallback` - Memoized functions
- `useEffect` - Side effects (subscriptions, scrolling)
- `useContext` - Global state access

### Important React Gotchas Fixed
1. **useRef vs plain object**: Must use `useRef(null)` not `{ current: null }` for STOMP client reference
2. **Stale closures**: Pass values directly (not via state) when state updates are too slow
3. **Dependency arrays**: Be careful with functions in `useCallback` dependencies

### Original Test UI
The file `src/App.jsx` contains the **original minimal test UI** and is preserved unchanged. It can be accessed via the navigation toggle at the top of the page.

## Styling

- Located in `src/chat/ChatApp.css`
- WhatsApp/iMessage-inspired design
- Responsive layout (collapses sidebar on mobile)
- Component-scoped CSS classes (all prefixed with `chat-`)
- Status colors: connected (green), connecting (yellow), disconnected (red)
- Message bubbles with timestamps and read receipts

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
