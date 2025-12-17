# Tasks: Dashboard & Navigation Refactor

**Feature**: `004-dashboard-refactor`  
**Spec**: `specs/004-dashboard-refactor/spec.md`  
**Status**: Completed  

## Phase 1: Foundation (Layout & Components)

*Goal: Establish the persistent Sidebar navigation and layout structure.*

- [x] T001 Create `Sidebar` component in `frontend/src/components/layout/Sidebar.tsx` (Desktop fixed aside)
- [x] T002 Create `MobileNav` component in `frontend/src/components/layout/MobileNav.tsx` (Bottom tab bar)
- [x] T003 Update `frontend/src/app/(protected)/layout.tsx` to use Grid/Flex layout with Sidebar and MobileNav
- [x] T004 Verify responsive behavior (Sidebar hides on mobile, Bottom Nav shows)

## Phase 2: Home Dashboard

*Goal: Redesign Home to show Upcoming/Past matches.*

- [x] T005 Implement `getUpcomingMatches` and `getPastMatches` actions in `frontend/src/app/(protected)/home/actions.ts` (Query lobbies via membership)
- [x] T006 Create `MatchList` component in `frontend/src/components/dashboard/MatchList.tsx` (Reusable list for matches)
- [x] T007 [P] Create `StatCard` component in `frontend/src/components/dashboard/StatCard.tsx` (Simple stats like "Games Played")
- [x] T008 Update `frontend/src/app/(protected)/home/page.tsx` to render Upcoming and Past sections using fetched data
- [x] T009 Add "Empty State" UI for users with no matches (CTA to "Find Match")

## Phase 3: Enhanced Find Match

*Goal: Recommended lobbies and Quick Filters.*

- [x] T010 Implement `getRecommendedLobbies` action in `frontend/src/app/(protected)/matchmaking/find/actions.ts` (Fetch lobbies matching user's game profiles)
- [x] T011 [P] Create `QuickFilterBar` component in `frontend/src/components/matchmaking/QuickFilterBar.tsx` (Horizontal scrollable game chips)
- [x] T012 Update `frontend/src/app/(protected)/matchmaking/find/page.tsx` to show "Recommended" list by default
- [x] T013 Integrate `QuickFilterBar` to filter the list client-side (or server re-fetch)
- [x] T014 Change "Find Match" Wizard entry point to a "More Filters" button in the Quick Filter bar (preserving existing wizard logic as modal or sub-route if needed, or just refactoring current page to toggle mode) -> *Decision: Keep current Wizard as the "More Filters" destination or state.*

## Phase 4: Polish & Navigation

*Goal: Clean up links and ensure smooth flow.*

- [x] T015 Update Sidebar links to point to correct routes (`/home`, `/matchmaking/find`, `/matchmaking/host`, `/profile`)
- [x] T016 Add placeholder links for `/friends` and `/leaderboard` (future features)
- [x] T017 Ensure "Back" buttons in sub-pages (Lobby, Profile) navigate correctly within the new layout context
- [x] T018 Update global `globals.css` if needed for sidebar spacing (e.g., `pl-64` for main content on desktop)

## Implementation Strategy

1.  **Layout First**: Changing the layout affects everything. Do T001-T004 first.
2.  **Home**: Immediate value.
3.  **Find Match**: Refactor existing page.

## Dependencies

- **F03**: Lobbies must exist to be displayed.
- **F02**: Game Profiles needed for recommendations.
