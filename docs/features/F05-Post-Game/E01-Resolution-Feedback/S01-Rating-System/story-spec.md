# Story: Rating Modal
**ID:** F05-E01-S01

## User Story
As a player, I want to rate my teammates after a game to build the reputation system.

## Functional Requirements
1.  **Trigger:** Host clicks "Complete Match".
2.  **Input:** 1-5 Stars per teammate. Optional Tags (Friendly, Carry).
3.  **Logic:** Calculate new average.
4.  **Toxicity UX (The Mirror):** If rating < 2 stars, prompt: "Are you sure? Constructive feedback helps everyone."

## UX Requirements
-   **Blocking:** User cannot dismiss modal until rated (or highly penalized "Skip").
-   **Animation:** Fun, quick interactions.
