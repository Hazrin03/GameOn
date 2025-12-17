# Feature Specification: Room Chat

**Feature Branch**: `008-room-chat`
**Status**: Draft

## User Scenarios

### User Story 1: Real-time Lobby Chat
**As a** lobby member,
**I want to** send text messages to the other players in the lobby,
**So that** we can coordinate our strategy before the game starts.

**Acceptance Criteria:**
1.  **Chat Interface**: A chat box is present in the Lobby Room (Right side panel).
2.  **Real-time**: Messages appear instantly for all connected members without refreshing.
3.  **Persistency**: Chat history is preserved (stored in DB) so late joiners can see context.
4.  **Sender ID**: Messages clearly show who sent them (Avatar + Username).
5.  **System Messages**: The chat logs important events (e.g., "User X joined", "Lobby Closed").

### User Story 2: Mobile Responsiveness
**As a** mobile user,
**I want to** be able to toggle the chat view,
**So that** it doesn't take up the whole screen when I'm looking at player slots.

**Acceptance Criteria:**
1.  On mobile, Chat is a tab or a drawer that can be opened/closed.

## Requirements

### Database
-   **Table `lobby_messages`**:
    -   `id` (uuid, pk)
    -   `lobby_id` (uuid, fk lobbies)
    -   `user_id` (uuid, fk users, nullable for system messages)
    -   `content` (text)
    -   `created_at` (timestamptz)

### UI/UX
-   **Component**: `LobbyChat` (already exists as placeholder, needs implementation).
-   **Input**: Text field with "Send" button (and Enter key support).
-   **Scroll**: Auto-scroll to bottom on new message.

## Technical Constraints
-   Use **Supabase Realtime** (Channel: `lobby:{id}`) to listen for `INSERT` on `lobby_messages`.
-   Limit message length (e.g., 500 chars).
