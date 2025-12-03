# Tasks: Matchmaking System

**Feature**: `003-matchmaking`  
**Spec**: `specs/003-matchmaking/spec.md`  
**Status**: Completed  

## Phase 1: Setup (Database & Realtime)

*Goal: Create matchmaking tables and enable Realtime.*

- [x] T001 Apply SQL schema (lobbies, lobby_members, policies) from `specs/003-matchmaking/contracts/schema.sql`
- [x] T002 Generate updated TypeScript types in `frontend/src/types/supabase.ts` (run type generator or manual update)
- [x] T003 Create `frontend/src/types/matchmaking.ts` for Lobby and Member interfaces (matching DB + JSONB types)
- [x] T004 Create reusable `useRealtimeSubscription` hook in `frontend/src/lib/hooks/useRealtime.ts` for listening to table changes

## Phase 2: Foundation (Actions & Utilities)

*Goal: Server actions for lobby management.*

- [x] T005 Create `frontend/src/app/(protected)/lobbies/actions.ts` with `createLobby`, `joinLobby`, `leaveLobby` actions
- [x] T006 Implement `getLobbies` action with filters (Game ID, Status) in `frontend/src/app/(protected)/lobbies/actions.ts`
- [x] T007 Implement `getLobby` action (single fetch with members) in `frontend/src/app/(protected)/lobbies/actions.ts`
- [x] T008 [P] Create Zod schema for Lobby Creation in `frontend/src/lib/validations/matchmaking.ts`

## Phase 3: User Story 2 - Create & Manage Lobby

*Goal: Users can host a game lobby.*

- [x] T009 [P] [US2] Create `CreateLobbyForm` component in `frontend/src/components/matchmaking/CreateLobbyForm.tsx` (Game select, Requirements inputs)
- [x] T010 [P] [US2] Create `LobbyChat` placeholder component (UI only) in `frontend/src/components/matchmaking/LobbyChat.tsx`
- [x] T011 [US2] Create Lobby Page at `frontend/src/app/(protected)/lobby/[id]/page.tsx` (Render details + Member List)
- [x] T012 [US2] Integrate `createLobby` action with `CreateLobbyForm`
- [x] T013 [US2] Implement Realtime updates in Lobby Page (Member joins/leaves) using the hook from T004
- [x] T014 [US2] Implement "Kick Member" and "Start Game" (status update) buttons for Host

## Phase 4: User Story 1 - Find a Match

*Goal: Discovery-based lobby browsing.*

- [x] T015 [P] [US1] Create `LobbyCard` component in `frontend/src/components/matchmaking/LobbyCard.tsx` (Summary view)
- [x] T016 [P] [US1] Create `LobbyList` component in `frontend/src/components/matchmaking/LobbyList.tsx` (Grid/List of cards + Filter bar)
- [x] T017 [US1] Create Lobbies Index Page at `frontend/src/app/(protected)/lobbies/page.tsx`
- [x] T018 [US1] Implement "Filter by Game" logic in `LobbyList` using F02 constants
- [x] T019 [US1] Integrate `joinLobby` action on `LobbyCard` button
- [x] T020 [US1] Implement basic Compatibility Score visual indicator (e.g., "Match: High") based on Rank overlap

## Phase 5: Polish & Cross-Cutting

*Goal: UX refinements and cleanup.*

- [ ] T021 Add navigation link to "/lobbies" in the main Dashboard/Home
- [ ] T022 Implement "Heartbeat" logic (update `updated_at` on lobby interaction) to keep lobbies fresh
- [ ] T023 Add visual indicators for "Full" lobbies (disable join button)
- [ ] T024 Add toast notifications for Lobby actions (Joined, Kicked, Error)

## Implementation Strategy

1.  **Realtime First**: Get the subscription working early to verify multi-user updates.
2.  **Host Logic**: Build the "Room" experience first (`/lobby/[id]`) so "Joining" has a destination.
3.  **Discovery**: Build the list last, as it just aggregates existing rooms.

## Dependencies

- **US1**: Depends on US2 (needs lobbies to find).
- **US2**: Depends on Phase 1 (DB tables).