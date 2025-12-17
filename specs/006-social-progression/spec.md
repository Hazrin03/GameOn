# Feature Specification: Social Progression

**Feature Branch**: `006-social-progression`
**Status**: Draft

## User Scenarios

### User Story 1: Friend Management
**As a** player,
**I want to** build a friend list by sending and accepting requests,
**So that** I can easily find people I enjoy playing with.

**Acceptance Criteria:**
1.  User can send a friend request to another user via their profile or member card.
2.  Recipient receives a notification/request in a dedicated "Friends" area.
3.  Recipient can Accept (becomes bidirectional friend) or Decline.
4.  User can Block another user (prevents interaction).
5.  Friends list is viewable on a dedicated page (`/friends`).

### User Story 2: Leveling & XP
**As a** player,
**I want to** earn XP for platform activities,
**So that** I can show off my veteran status.

**Acceptance Criteria:**
1.  **XP Sources**:
    -   Completing a match (Host marks 'closed').
    -   Receiving a positive rating (>=4 stars).
2.  **Visuals**:
    -   XP Bar shown on Dashboard/Profile.
    -   Level displayed near Avatar.
3.  **Level Up**: When XP threshold is crossed, user level increases.

## Requirements

### Database
-   **Table `friendships`**:
    -   `user_id_1` (uuid)
    -   `user_id_2` (uuid)
    -   `status` (enum: 'pending', 'accepted', 'blocked')
    -   `action_user_id` (uuid, who initiated the last status change)
    -   `created_at`, `updated_at`
-   **Update `users`**:
    -   `xp` (int, default 0)
    -   `level` (int, default 1)

### UI/UX
-   **Friends Page**: Tabs for "Online", "All Friends", "Pending Requests", "Blocked".
-   **XP Bar**: Progress component.

## Technical Constraints
-   XP Math: `Level = floor(sqrt(XP / 100)) + 1` (Simple curve) or fixed table.
-   Friendship uniqueness: Store ordered UUIDs or check both directions.
