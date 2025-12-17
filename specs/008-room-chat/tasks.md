# Tasks: Room Chat

**Feature**: `008-room-chat`
**Spec**: `specs/008-room-chat/spec.md`
**Status**: Completed

## Phase 1: Database & Backend

*Goal: Store and secure messages.*

- [x] T001 Define SQL schema for `lobby_messages`
- [x] T002 Update `frontend/src/types/supabase.ts` with new table definition
- [x] T003 Create server action `sendMessage` in `frontend/src/app/(protected)/lobbies/actions.ts`

## Phase 2: UI Implementation

*Goal: Make the chat functional.*

- [x] T004 Implement `LobbyChat` component logic (Fetch initial history + Subscribe to Realtime)
- [x] T005 Create `ChatMessage` component (Bubble style: Right for self, Left for others)
- [x] T006 Add "System Message" styling (Centered, gray text)
- [x] T007 Implement Auto-scroll to bottom behavior

## Phase 3: Integration

*Goal: Connect events to chat.*

- [x] T008 Update `joinLobby` and `leaveLobby` actions to insert a system message
- [x] T009 Verify Mobile layout (ensure chat doesn't break overflow)
