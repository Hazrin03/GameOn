# Story: Lobby Feed
**ID:** F03-E02-S01

## User Story
As a player, I want to see a list of available lobbies so I can choose one to join.

## Functional Requirements
1.  **Display:** List of "Lobby Cards".
2.  **Data per Card:** Host Name, Host Rank, Game, Title, Slots Filled (e.g., 2/5).
3.  **Pagination:** Infinite Scroll.
4.  **Auto-cleanup:** Do not show lobbies older than 2 hours (Ghost Lobbies).

## UX Requirements
-   **Layout:** Dense mobile view (cards), grid view on Desktop.
-   **Status:** "Full" overlay if 5/5 slots taken.
-   **Empty State:** "Quiet out there. Be the first to Host a lobby!" with CTA button.
