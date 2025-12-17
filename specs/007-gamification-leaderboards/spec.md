# Feature Specification: Gamification & Leaderboards

**Feature Branch**: `007-gamification-leaderboards`
**Status**: Draft

## User Scenarios

### User Story 1: Leaderboards
**As a** competitive player,
**I want to** see how I rank against other players and my friends,
**So that** I have a goal to strive for and can brag about my status.

**Acceptance Criteria:**
1.  **Global Leaderboard**: Shows top players based on Total XP/Level.
2.  **Friends Leaderboard**: Shows ranking among the user's friend list.
3.  **Timeframes**: (Optional V2) Weekly vs All-time. For now, stick to All-time.
4.  User's own row is highlighted or pinned if they are not in the top view.

### User Story 2: Achievements & Badges
**As a** player,
**I want to** earn badges for specific milestones (e.g., "10 Games Played", "5-Star Rating"),
**So that** my profile looks unique and shows off my accomplishments.

**Acceptance Criteria:**
1.  **Achievement System**: Backend tracks specific counters (games_played, reputation, etc.).
2.  **Notification**: User gets a toast/notify when an achievement is unlocked.
3.  **Profile Display**: Badges are displayed on the User Profile.

## Requirements

### Database
-   **Table `achievements`**: Definitions of achievements.
    -   `id` (code, e.g., 'GAMES_10')
    -   `name` (text)
    -   `description` (text)
    -   `icon_url` (text)
    -   `xp_reward` (int)
-   **Table `user_achievements`**: Unlocks.
    -   `user_id` (uuid)
    -   `achievement_id` (code)
    -   `unlocked_at` (timestamp)
-   **Update `users`**: Ensure indexes exist for sorting by XP/Level.

### UI/UX
-   **Leaderboard Page**: A new route `/leaderboard` accessible from the Sidebar.
    -   Table view: Rank, Avatar, Name, Level, XP.
-   **Profile Update**: Section to display unlocked badges.

## Technical Constraints
-   Leaderboard queries must be performant (limit 50-100).
-   Achievement checking can happen async (after game end) to avoid slowing down the match closure.
