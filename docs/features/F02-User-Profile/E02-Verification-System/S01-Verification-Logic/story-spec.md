# Story: Verification Status
**ID:** F02-E02-S01

## User Story
As a user, I want to know my verification status so I can access restricted lobbies.

## Functional Requirements
1.  **Default State:** "Unverified" upon creation.
2.  **Pending State:** "Pending" immediately after screenshot upload.
3.  **Verified State:** Admin toggles bool to True.
4.  **Display:** Badges on profile and in Lobby.

## UX Requirements
-   **Visual:** -   Verified = Blue Checkmark.
    -   Pending = Yellow Clock icon.
    -   Unverified = Grey badge.
-   **Restriction:** If Unverified, show tooltip "Upload proof to verify" when hovering over locked features.
