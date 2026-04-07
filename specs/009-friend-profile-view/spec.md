# Feature Specification: View Friend Profile

**Feature**: `009-friend-profile-view`
**Status**: Draft

## User Scenarios

### User Story 1: View Friend's Profile
**As a** registered user,
**I want to** view the profile of a user who is already on my friends list,
**So that** I can see their stats, level, and recent activity.

**Acceptance Criteria:**
1.  User can click on a friend in the "Friends List" to navigate to their profile.
2.  Profile displays the friend's Avatar, Username, and Level/XP.
3.  Profile displays the friend's "Game Profiles" (connected accounts) if linked.
4.  Profile displays the friend's "Achievements" (badges).
5.  A "Remove Friend" or "Block" action is available on the profile.

### User Story 2: View Stranger's Profile
**As a** registered user,
**I want to** view the profile of a user I found via search or in a lobby,
**So that** I can decide whether to send them a friend request.

**Acceptance Criteria:**
1.  User can click on a user's avatar in the "Lobby" or "Search Results" to view their profile.
2.  Profile displays the public info: Avatar, Username, Level.
3.  An "Add Friend" button is displayed if they are not yet friends.
4.  If a request is already pending, the button shows "Request Sent" or "Accept Request" (depending on direction).

## Functional Requirements

### Profile Display
1.  The system **MUST** provide a public profile page accessible via a unique URL (e.g., `/profile/[userId]`).
2.  The profile page **MUST** display:
    *   Username
    *   Avatar
    *   Level and XP Progress
    *   Bio/Description
    *   Connected Game Accounts (Steam, Riot, etc.)
    *   Earned Achievements
3.  The system **MUST** adapt the available actions based on the relationship status:
    *   **Self**: Edit Profile
    *   **Friend**: Message, Remove Friend, Block
    *   **Stranger**: Add Friend, Block
    *   **Pending (Sent)**: Cancel Request
    *   **Pending (Received)**: Accept/Decline Request

### Navigation & Access
1.  Users **MUST** be able to access the profile from:
    *   The Global Search bar
    *   The Friends List
    *   Lobby Member lists
2.  Clicking a user card/row **SHOULD** open the profile (either as a modal or a new page). *Assumption: New Page for better scalability.*

## Non-Functional Requirements

### Performance
1.  Profile data **MUST** load in under 1 second on standard 4G networks.

### Security
1.  Users **MUST NOT** be able to edit another user's profile.
2.  Blocked users **MUST NOT** be able to view the profile of the user who blocked them.

## Data Model

No new tables required. Existing `users`, `game_identities`, `user_achievements`, and `friendships` tables are sufficient.

## Edge Cases

1.  **User Not Found**: If the URL contains an invalid User ID, the system displays a 404 "User Not Found" page.
2.  **Blocked View**: If User A has blocked User B, and User B tries to view User A's profile, the system displays a "User Not Found" or "Profile Unavailable" message to protect User A's privacy.
3.  **Self View via URL**: If a user navigates to their own public profile URL, they see the "Self" view (with Edit options), identical to the private profile page.

## Success Criteria

1.  **Interaction Rate**: 20% of friend requests are preceded by a profile view (indicating users are checking before adding).
2.  **Latency**: Average time to render profile page is < 800ms.

## Assumptions

1.  All user profiles are public by default (no "private profile" setting for this MVP).
2.  The existing `ProfilePage` (`/profile`) currently shows the *current user*. It needs to be refactored or a new `/profile/[id]` route created to handle *other users*.
