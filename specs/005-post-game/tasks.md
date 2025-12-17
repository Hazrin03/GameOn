# Tasks: Post-Game Resolution & Feedback

**Feature**: `005-post-game`
**Spec**: `specs/005-post-game/spec.md`
**Status**: Completed

## Phase 1: Database & Backend

*Goal: specific tables for ratings and reports.*

- [x] T001 Apply SQL schema (match_ratings, user_reports, user updates) in `specs/005-post-game/contracts/schema.sql`
- [x] T002 Update TypeScript types in `frontend/src/types/supabase.ts` and `frontend/src/types/matchmaking.ts`
- [x] T003 Create server actions `submitRating` and `submitReport` in `frontend/src/app/(protected)/lobbies/rating-actions.ts`

## Phase 2: UI Components

*Goal: Components for the rating flow.*

- [x] T004 Create `StarRating` component in `frontend/src/components/ui/StarRating.tsx`
- [x] T005 Create `PlayerRatingCard` component in `frontend/src/components/matchmaking/post-game/PlayerRatingCard.tsx`
- [x] T006 Create `ReportDialog` component in `frontend/src/components/matchmaking/post-game/ReportDialog.tsx`
- [x] T007 Create `PostGameModal` container in `frontend/src/components/matchmaking/post-game/PostGameModal.tsx`

## Phase 3: Integration

*Goal: Connect the flow to the Lobby lifecycle.*

- [x] T008 Integrate `PostGameModal` into `RealtimeLobbyWrapper` or `LobbyPage` to appear when status becomes 'closed'
- [x] T009 Implement `submitRating` integration in the modal
- [x] T010 Implement `submitReport` integration in the dialog
- [x] T011 Verify "Mirror" logic (low rating warning)

## Phase 4: Polish

- [x] T012 Add toast notifications for success
- [x] T013 Ensure modal cannot be easily dismissed without action (or add a 'Skip' button if decided)
