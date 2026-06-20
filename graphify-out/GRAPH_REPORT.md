# Graph Report - .  (2026-06-15)

## Corpus Check
- Corpus is ~20,570 words - fits in a single context window. You may not need a graph.

## Summary
- 173 nodes · 240 edges · 18 communities (14 shown, 4 thin omitted)
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.85)
- Token cost: 126,994 input · 22,000 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Chat App Architecture Docs|Chat App Architecture Docs]]
- [[_COMMUNITY_Message Send & UI Flow|Message Send & UI Flow]]
- [[_COMMUNITY_STOMP Connection & Identity|STOMP Connection & Identity]]
- [[_COMMUNITY_Package Configuration|Package Configuration]]
- [[_COMMUNITY_Chat Component Structure (AST)|Chat Component Structure (AST)]]
- [[_COMMUNITY_graphify Setup & Hooks|graphify Setup & Hooks]]
- [[_COMMUNITY_graphify Extraction Pipeline|graphify Extraction Pipeline]]
- [[_COMMUNITY_Frontend Design Skill|Frontend Design Skill]]
- [[_COMMUNITY_App Entry & Navigation|App Entry & Navigation]]
- [[_COMMUNITY_JWT Auth Utilities (AST)|JWT Auth Utilities (AST)]]
- [[_COMMUNITY_WebSocket Disconnect Handling|WebSocket Disconnect Handling]]
- [[_COMMUNITY_Test UI Disconnect Handler|Test UI Disconnect Handler]]
- [[_COMMUNITY_useContacts Function (AST)|useContacts Function (AST)]]
- [[_COMMUNITY_useOnlineUsers Function (AST)|useOnlineUsers Function (AST)]]

## God Nodes (most connected - your core abstractions)
1. `chat-app Project CLAUDE.md (Architecture Guide)` - 18 edges
2. `Chat Application File Structure (src/chat/)` - 14 edges
3. `Frontend Design Skill` - 8 edges
4. `ChatApp` - 8 edges
5. `useChat()` - 7 edges
6. `graphify Skill (/graphify command)` - 7 edges
7. `ChatApp.handleConnect` - 7 edges
8. `ChatWindow` - 7 edges
9. `Online Users Management (REST + WebSocket Sync)` - 6 edges
10. `Multi-format user identity resolution (currentUserId/currentUserName/stompUserName)` - 6 edges

## Surprising Connections (you probably didn't know these)
- `Run Instructions (npm install, npm run dev)` --semantically_similar_to--> `Local Tool Permissions (npm install/run, curl localhost:5173)`  [INFERRED] [semantically similar]
  README.md → .claude/settings.local.json
- `Frontend Design Skill (Claude Skills Copy)` --semantically_similar_to--> `Frontend Design Skill`  [INFERRED] [semantically similar]
  .claude/skills/frontend-design/SKILL.md → .agents/skills/frontend-design/SKILL.md
- `Apache License 2.0 (Claude Skills Frontend Design Copy)` --semantically_similar_to--> `Apache License 2.0 (Frontend Design Skill)`  [INFERRED] [semantically similar]
  .claude/skills/frontend-design/LICENSE.txt → .agents/skills/frontend-design/LICENSE.txt
- `graphify Integration in Project CLAUDE.md` --conceptually_related_to--> `PreToolUse Hooks (graphify enforcement)`  [INFERRED]
  CLAUDE.md → .claude/settings.json
- `Test App Usage Flow (Paste JWT, Connect, Send Message)` --semantically_similar_to--> `ConnectionPanel.jsx (JWT Input and Connection UI)`  [INFERRED] [semantically similar]
  README.md → CLAUDE.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **graphify Pipeline Step Sequence (Detect through Cleanup)** — graphify_step1_install, graphify_step2_detect, graphify_step3_extract, graphify_step4_build_cluster, graphify_step5_label_communities, graphify_step6_outputs, graphify_step9_manifest_cleanup [EXTRACTED 1.00]
- **Chat Message Send/Display Flow Components** — usestompclient_hook, chat_app_message_sending_flow, messagelist_jsx, chatcontext_jsx, chat_app_message_alignment_logic [INFERRED 0.85]
- **graphify Enforcement Chain (CLAUDE.md, Hooks, Skill)** — chat_app_graphify_integration, settings_pretooluse_hooks, graphify_skill_md, claude_md_graphify_pointer [INFERRED 0.85]
- **Parallel STOMP connection setup implementations across the codebase** — chatapp_handleconnect, src_app_handleconnect, usestompclient_connect [INFERRED 0.85]
- **Duplicated online-users fetch/update logic between ChatApp and deprecated useOnlineUsers hook** — chatapp_fetchonlineusers, chatapp_handleonlineusersupdate, useonlineusers_fetchonlineusers, useonlineusers_handleonlineusersupdate, useonlineusers_getcontacts [INFERRED 0.90]
- **End-to-end message send flow: MessageInput -> ChatWindow -> ChatContext -> ChatApp -> STOMP** — messageinput_handlesend, chatwindow_handlesendmessage, chatcontext_sendmessage, chatapp_sendmessage, concept_temp_id_optimistic_message [EXTRACTED 1.00]

## Communities (18 total, 4 thin omitted)

### Community 0 - "Chat App Architecture Docs"
Cohesion: 0.09
Nodes (38): src/App.jsx (Original Minimal Test UI), ChatMessage Data Model (TypeScript Interface), chat-app Project CLAUDE.md (Architecture Guide), CORS Configuration via Vite Proxy, Chat Application File Structure (src/chat/), Chat History Fetching Flow (Reverse DESC to ASC), Message Alignment Logic (isOwn Determination), Message Sending Flow (Optimistic UI Update) (+30 more)

### Community 1 - "Message Send & UI Flow"
Cohesion: 0.12
Nodes (22): ChatApp, ChatApp.getMessages, ChatApp.sendMessage, ChatApp.setMessagesForContact, ChatProvider, ChatProvider.getMessagesForContact, ChatProvider.sendMessage (optimistic), ChatProvider.setMessagesForContactInternal (+14 more)

### Community 2 - "STOMP Connection & Identity"
Cohesion: 0.15
Nodes (19): ChatApp.fetchOnlineUsers, ChatApp.handleConnect, ChatApp.handleOnlineUsersUpdate, /user/queue/messages STOMP destination, Multi-format user identity resolution (currentUserId/currentUserName/stompUserName), ConnectionPanel.handleConnectClick, decodeJWT, getUserIdFromToken (+11 more)

### Community 3 - "Package Configuration"
Cohesion: 0.12
Nodes (16): dependencies, react, react-dom, @stomp/stompjs, devDependencies, vite, @vitejs/plugin-react, name (+8 more)

### Community 4 - "Chat Component Structure (AST)"
Cohesion: 0.26
Nodes (8): ChatWindow(), ContactList(), MessageInput(), MessageList(), ChatContext, ChatProvider(), useChat(), useChatHistory()

### Community 5 - "graphify Setup & Hooks"
Cohesion: 0.22
Nodes (13): graphify Integration in Project CLAUDE.md, Global graphify Trigger Pointer (.claude/CLAUDE.md), graphify add / --watch Commands, graphify Commit Hook and CLAUDE.md Integration, graphify Full Pipeline (Detect -> Extract -> Build -> Cluster -> Report), graphify query Command, graphify Query Fast Path (existing graph.json), graphify Skill (/graphify command) (+5 more)

### Community 6 - "graphify Extraction Pipeline"
Cohesion: 0.22
Nodes (11): Extraction Subagent (general-purpose, writes chunk JSON), graphify Honesty Rules (EXTRACTED/INFERRED/AMBIGUOUS audit trail), Part A - Structural (AST) Extraction for Code Files, Part B - Semantic Extraction via Parallel Subagents, Part C - Merge AST + Semantic Extraction, Semantic Extraction Cache (check_semantic_cache / save_semantic_cache), Step 3 - Extract Entities and Relationships, Step 4 - Build Graph, Cluster, Analyze, Generate Outputs (+3 more)

### Community 7 - "Frontend Design Skill"
Cohesion: 0.33
Nodes (10): AI-Generated Design Look Calibration (Three Common Defaults), Apache License 2.0 (Frontend Design Skill), Distinctive Design Over Templated Defaults, Ground Design in the Subject, Restraint and Self-Critique in Design, Frontend Design Skill, Two-Pass Design Process (Brainstorm, Plan, Critique, Build), Writing as Design Material (+2 more)

### Community 8 - "App Entry & Navigation"
Cohesion: 0.33
Nodes (3): ChatApp(), Root (navigation component), App()

### Community 9 - "JWT Auth Utilities (AST)"
Cohesion: 0.52
Nodes (5): ConnectionPanel(), decodeJWT(), getUserIdFromToken(), getUserNameFromToken(), isTokenExpired()

## Knowledge Gaps
- **40 isolated node(s):** `name`, `private`, `version`, `type`, `dev` (+35 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ChatApp` connect `Message Send & UI Flow` to `App Entry & Navigation`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Why does `chat-app Project CLAUDE.md (Architecture Guide)` connect `Chat App Architecture Docs` to `graphify Setup & Hooks`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Why does `Root (navigation component)` connect `App Entry & Navigation` to `Message Send & UI Flow`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **What connects `name`, `private`, `version` to the rest of the system?**
  _41 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Chat App Architecture Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.08677098150782361 - nodes in this community are weakly interconnected._
- **Should `Message Send & UI Flow` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._
- **Should `STOMP Connection & Identity` be split into smaller, more focused modules?**
  _Cohesion score 0.14619883040935672 - nodes in this community are weakly interconnected._