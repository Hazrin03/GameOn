# Feature: Post-Game Resolution & Feedback
**Feature Branch**: `005-post-game`
**Status**: Planned

## User Scenarios

### User Story 1: Rating Teammates
**As a** player who just finished a match,
**I want to** rate my teammates' performance and behavior,
**So that** I can contribute to their reputation and the community quality.

**Acceptance Criteria:**
1.  When a lobby status changes to `closed`, a "Post-Game Report" modal appears for all members.
2.  User sees a list of other players in the lobby (excluding themselves).
3.  User can assign 1-5 stars to each player.
4.  User can select optional tags (e.g., "Friendly", "Carry", "Toxic").
5.  If a user rates < 2 stars, a prompt appears asking for constructive feedback (or confirmation).
6.  User cannot close the modal until ratings are submitted (or explicitly skipped, if we allow skipping).

### User Story 2: Reporting Toxicity
**As a** player,
**I want to** report abusive behavior during the post-game flow,
**So that** bad actors are flagged for review.

**Acceptance Criteria:**
1.  A "Report" button is available next to each player in the rating list.
2.  Clicking "Report" opens a dialog to select a reason (e.g., "Abuse", "AFK", "Throwing").
3.  Reporting is private; the reported user is not notified.
4.  Reports are stored in the backend.

## Requirements

### Database
-   **Table `match_ratings`**: Stores ratings given by users.
    -   `id` (uuid, pk)
    -   `lobby_id` (uuid, fk lobbies)
    -   `rater_id` (uuid, fk users)
    -   `rated_id` (uuid, fk users)
    -   `stars` (int, 1-5)
    -   `tags` (text[])
    -   `created_at` (timestamptz)
-   **Table `user_reports`**: Stores reports.
    -   `id` (uuid, pk)
    -   `lobby_id` (uuid, fk lobbies)
    -   `reporter_id` (uuid, fk users)
    -   `reported_id` (uuid, fk users)
    -   `reason` (text)
    -   `status` (text: 'pending', 'reviewed')
    -   `created_at` (timestamptz)
-   **Update `users`**: Add reputation tracking fields.
    -   `reputation_score` (float, default 5.0)
    -   `games_played` (int, default 0)

### UI/UX
-   **Modal**: Overlay that blocks interaction with the rest of the app until completed.
-   **Star Component**: Interactive star rating.
-   **Tags**: Clickable chips.

## Technical Constraints
-   Must work with Supabase Realtime (trigger modal on status change).
-   Must ensure users can only rate members of the same lobby.
-   Prevent duplicate ratings for the same lobby/pair.