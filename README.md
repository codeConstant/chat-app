# WebSocket/STOMP Test App

A minimal test app for connecting to a Spring Boot WebSocket/STOMP backend with JWT authentication.

## Run Instructions

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will run on http://localhost:5173

## Usage

1. Paste your JWT Bearer token in the token textarea
2. Click "Connect" to establish WebSocket connection
3. Once connected, type a message and click "Send"
4. Watch the log panel for:
   - Connection events
   - Sent messages
   - Received messages from `/user/queue/messages`
   - Any errors

## Configuration

- **WebSocket URL**: `ws://localhost:30000/ws` (default, editable)
- **Send Destination**: `/app/chat.test`
- **Subscribe Destination**: `/user/queue/messages`
- **Auth Header**: `Authorization: Bearer <token>`
