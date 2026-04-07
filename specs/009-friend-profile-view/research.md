# Research: View Friend Profile

**Feature**: `009-friend-profile-view`
**Status**: Completed

## Decisions

### Routing Strategy
- **Decision**: Implement a new dynamic route `frontend/src/app/(protected)/profile/[userId]/page.tsx` for viewing other users.
- **Rationale**: 
  - Keeps the existing "Self Profile" (`/profile`) logic clean and focused on editing/private settings.
  - Follows standard Next.js App Router patterns for dynamic resources.
  - Allows easy linking from anywhere in the app via `/profile/<uuid>`.
- **Alternatives Considered**: 
  - Refactoring `/profile` to accept an optional query param. Rejected because it complicates the permissions logic (Edit vs View) in a single file.

### Component Architecture
- **Decision**: Refactor the existing `ProfilePage` to extract presentational components.
- **New Components**:
  - `ProfileHeader`: Avatar, Username, Level, Bio.
  - `ProfileStats`: XP Bar, basic stats.
  - `GameProfileList`: Display connected accounts.
  - `AchievementList`: Display badges.
- **Rationale**: These UI elements are identical for "Self" and "Other" views. Sharing code prevents UI drift.

### Relationship Status Logic
- **Decision**: The new page must perform a "Relationship Check" on load.
- **Logic**:
  1. Fetch `viewedUser` data.
  2. Fetch `currentUser` session.
  3. Query `friendships` table for a row connecting `viewedUser.id` and `currentUser.id`.
  4. Determine status: `Self` (ids match), `Friend`, `Pending_Sent`, `Pending_Received`, `Stranger`, or `Blocked`.
- **Rationale**: The available actions (Add Friend, Cancel Request, etc.) depend entirely on this computed status.

### Data Security (RLS)
- **Decision**: Ensure RLS policies on `users` (public profile fields), `game_identities`, and `user_achievements` allow `SELECT` for authenticated users.
- **Rationale**: Currently, policies might be restrictive (e.g., `auth.uid() = user_id`). They need to be `true` for authenticated users to view others' profiles.
- **Action**: Check and update RLS policies if needed (via instructions to the user/DB agent).

## Unknowns Resolved

- **Database Schema**: Confirmed existence of `users`, `friendships` (recently added), `game_identities`, and `user_achievements` (implied by usage).
- **Tech Stack**: Next.js 14 (App Router), Supabase Auth & DB, Tailwind CSS.
