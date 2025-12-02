# Story: Slot Visualization & Logic
**ID:** F04-E01-S01

## User Story
As a user, I want to see who is in the lobby and take an open slot.

## Functional Requirements
1.  **Join:** Click join -> Update DB -> Socket emit "User Joined".
2.  **Concurrency:** Handle two users clicking last slot (First come first serve, second gets error).
3.  **Kick:** Host can remove user. Kicked user cannot rejoin this specific lobby ID.

## UX Requirements
-   **Visual:** 5 Circles (Avatars). Empty circles have a "+" sign.
-   **Host Indicator:** Crown icon on Host avatar.
-   **Kick Action:** "Kick" button only visible to Host.
