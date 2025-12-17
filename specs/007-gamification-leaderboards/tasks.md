# Tasks: Gamification & Leaderboards

**Feature**: `007-gamification-leaderboards`
**Spec**: `specs/007-gamification-leaderboards/spec.md`
**Status**: Completed

## Phase 1: Database & Backend

*Goal: Store achievements and optimize queries.*

- [x] T001 Define SQL schema for `achievements` and `user_achievements`
- [x] T002 Create migration/setup script to seed default achievements (e.g., "First Win", "10 Games", "Good Citizen")
- [x] T003 Create server actions `getGlobalLeaderboard` and `getFriendsLeaderboard`
- [x] T004 Create backend logic to check/award achievements (triggered by `submitRating` or Match Closure)

## Phase 2: Leaderboard UI

*Goal: Visualize the competition.*

- [x] T005 Create `LeaderboardRow` component
- [x] T006 Create `LeaderboardTable` component (with toggle for Global/Friends)
- [x] T007 Implement `/leaderboard` page

## Phase 3: Achievements UI

*Goal: Show off rewards.*

- [x] T008 Create `Badge` component (Icon + Tooltip)
- [x] T009 Update `UserProfile` (and `002` components) to display a grid of unlocked badges
- [x] T010 Add "Achievement Unlocked" Toast notification logic

## Phase 4: Integration & Polish

- [x] T011 Wire up the "Check Achievement" logic into the Post-Game flow (Feature 005)
- [x] T012 Verify Sidebar link works
