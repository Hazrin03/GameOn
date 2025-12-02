# Story: Host Match Form
**ID:** F03-E01-S01

## User Story
As a Host, I want to create a lobby with specific requirements so I can find the right teammates.

## Functional Requirements
1.  **Inputs:** Game, Title, Time, Description, Mic Requirement (Bool).
2.  **Rank Restriction:** Host can set "Min Rank".
3.  **Validation (The Lying Host):** -   Check Host's own verified rank. 
    -   If Host is Bronze, disable ability to set "Diamond Only".

## UX Requirements
-   **Dynamic Form:** Fields change based on Game selected (e.g., Roles for OW2 vs Valorant).
-   **Error State:** If validation fails, gray out the option and show tooltip: "You must be Verified Diamond to host a Diamond lobby."
