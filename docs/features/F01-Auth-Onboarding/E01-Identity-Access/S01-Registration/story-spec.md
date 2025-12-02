# Story: User Registration
**ID:** F01-E01-S01

## User Story
As a new visitor, I want to create a GameOn account using my email and password so that I can establish my Gamer Identity.

## Functional Requirements
1.  **Form Fields:** Email, Username, Password, Gender.
2.  **Validation:** - Check if Email/Username is unique in DB.
    - Password strength check (min 8 chars).
3.  **Security:** Hash passwords before storage (Bcrypt/Argon2).
4.  **Output:** Create User record in DB -> Return JWT -> Redirect to Onboarding.

## UX Requirements
-   **Style:** Minimalist form, mobile-friendly.
-   **Feedback:** "Gamified" success message upon creation (e.g., "Player 1 Ready" instead of "Success").
-   **Error Handling:** Inline validation for duplicate email/username.
-   **Animation:** Subtle fade-in on load.

## Edge Cases
-   Network timeout during submit (Show "Retry" button).
-   User tries to register with existing email (Link to Login).
