# Tasks: View Friend Profile

**Feature**: `009-friend-profile-view`
**Spec**: `specs/009-friend-profile-view/spec.md`
**Status**: Pending

## Phase 1: Setup

*Goal: Prepare the environment and components for reuse.*

- [ ] T001 Refactor `EditableProfileHeader` in `frontend/src/components/profile/EditableProfileHeader.tsx` to support read-only mode or extract common `ProfileHeader` component
- [ ] T002 Refactor `GameProfileManager` in `frontend/src/components/profile/GameProfileManager.tsx` to ensure it can display a read-only list of identities
- [ ] T003 [P] Verify `BadgeGrid` in `frontend/src/components/gamification/BadgeGrid.tsx` is reusable for other users
- [ ] T004 Create `ProfileActions` component in `frontend/src/components/profile/ProfileActions.tsx` to handle Add/Remove/Block logic based on `RelationshipStatus`

## Phase 2: Mock Data & Seeding

*Goal: Generate 100 mock users with complete profiles and preferences to support development and testing.*

- [ ] T005 Update `backend/src/db/connection.ts` to include `preferences JSONB DEFAULT '{}'::jsonB` in the `users` table definition
- [ ] T006 [P] Install `@faker-js/faker` as a dev dependency in `backend/package.json`
- [ ] T007 Create seeding script `backend/src/scripts/seedUsers.ts` to generate 100 users with avatars, bios, and preferences
- [ ] T008 Update `backend/src/scripts/seedUsers.ts` to generate random relationships (friends, pending) between mock users
- [ ] T009 Update `backend/src/scripts/seedUsers.ts` to assign random game identities and achievements to mock users
- [ ] T010 Execute the seed script to populate the local database
- [ ] T011 [P] Verify database population by querying `users` and `friendships` tables

## Phase 3: Foundational

*Goal: Core logic and data fetching.*

- [ ] T012 [P] Implement `getProfileData(userId)` server action in `frontend/src/app/(protected)/profile/actions.ts` (fetch User, Identities, Achievements)
- [ ] T013 Implement `getRelationshipStatus(currentUserId, targetUserId)` helper in `frontend/src/app/(protected)/profile/actions.ts`
- [ ] T014 [P] Update RLS policies (if needed) to allow public read access to `users`, `game_identities`, and `user_achievements` (Instruction for DB Agent)

## Phase 4: View Friend's Profile (US1)

*Goal: View details of existing friends.*

- [ ] T015 [US1] Create dynamic page `frontend/src/app/(protected)/profile/[userId]/page.tsx`
- [ ] T016 [US1] Integrate `getProfileData` and `getRelationshipStatus` in the new page
- [ ] T017 [US1] Assemble page using `ProfileHeader`, `ProfileActions`, `BadgeGrid`, and `GameProfileManager` (read-only)
- [ ] T018 [US1] Update `FriendCard` in `frontend/src/components/social/FriendCard.tsx` to link to `/profile/[userId]`

## Phase 5: View Stranger's Profile (US2)

*Goal: View details of non-friends and manage request status.*

- [ ] T019 [US2] Update `ProfileActions` to handle "Add Friend", "Cancel Request", "Accept Request" states
- [ ] T020 [US2] Update `LobbyMemberRow` in `frontend/src/components/matchmaking/LobbyMemberRow.tsx` to link to `/profile/[userId]`
- [ ] T021 [US2] Handle "User Not Found" and "Blocked" edge cases in `frontend/src/app/(protected)/profile/[userId]/page.tsx`

## Phase 6: Polish & Cross-Cutting

*Goal: Ensure smooth UX and consistency.*

- [ ] T022 Ensure self-view via `/profile/[myId]` redirects to `/profile` OR shows the "Edit" button correctly
- [ ] T023 Verify loading states and error handling for profile data fetching
- [ ] T024 Verify "Remove Friend" and "Block" actions update the UI immediately
- [ ] T025 [P] Run `npm run lint` and fix any new issues in `frontend` and `backend`

## Dependencies

- Phase 1 & 2 must complete before Phase 3
- T013 (Relationship Logic) is critical for T004 (ProfileActions)
- US1 (Friend View) provides the page structure for US2 (Stranger View)
- Seed data (Phase 2) is required to effectively test Phase 4 & 5

## Implementation Strategy

1.  **Seed**: Generate data first to make development visible.
2.  **Refactor**: Extract shared UI components.
3.  **Logic**: Build the data fetching and relationship checkers.
4.  **Page**: Assemble the dynamic page with real (mock) data.