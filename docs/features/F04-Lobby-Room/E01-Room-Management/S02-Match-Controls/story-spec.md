# Story: Match State Controls
**ID:** F04-E01-S02

## User Story
As a Host, I want to start or cancel the match to manage the team's lifecycle.

## Functional Requirements
1.  **Actions:**
    -   *Start Match:* Locks lobby (no new joins), status -> "In Progress".
    -   *Complete Match:* Status -> "Finished", triggers Rating.
    -   *Cancel:* Deletes lobby.
2.  **Edge Case:** If Host leaves/disconnects, disband lobby and notify users.

## UX Requirements
-   **Safety:** "Are you sure?" confirmation for Cancel/Complete.
-   **Feedback:** Toast notifications for all users when state changes ("Match Started! glhf").
