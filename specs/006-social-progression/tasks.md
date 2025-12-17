# Tasks: Social Progression

**Feature**: `006-social-progression`
**Spec**: `specs/006-social-progression/spec.md`
**Status**: Pending

## Phase 1: Database & Backend

*Goal: Friendship graph and XP storage.*

- [x] T001 Apply SQL schema (friendships, user XP/Level) in `specs/006-social-progression/contracts/schema.sql`
- [x] T002 Update TypeScript types in `frontend/src/types/supabase.ts` and `frontend/src/types/social.ts`
- [x] T003 Create server actions `sendFriendRequest`, `acceptFriendRequest`, `declineFriendRequest` in `frontend/src/app/(protected)/friends/actions.ts`
- [x] T004 Create server action `getFriends` and `getPendingRequests`
- [x] T005 Create util/trigger for XP calculation (handle in `submitRatings` or separate action)

## Phase 2: Friends UI

*Goal: Manage social connections.*

- [x] T006 Create `FriendCard` component in `frontend/src/components/social/FriendCard.tsx`
- [x] T007 Create `FriendList` component in `frontend/src/components/social/FriendList.tsx` (Tabs for All/Pending)
- [x] T008 Implement Friends Page at `frontend/src/app/(protected)/friends/page.tsx`
- [x] T009 Add "Add Friend" button to `PlayerRatingCard` or `LobbyMember` list

## Phase 3: Progression UI

*Goal: Visualize growth.*

- [x] T010 Create `XPProgressBar` component in `frontend/src/components/social/XPProgressBar.tsx`
- [x] T011 Update `Sidebar` or `StatCard` to show Level/XP
- [x] T012 Update `submitRatings` to award XP on completion

## Phase 4: Polish

- [x] T013 Add notification badge on Sidebar "Friends" link if pending requests exist

**Feature**: `006-social-progression`
**Spec**: `specs/006-social-progression/spec.md`
**Status**: Completed
