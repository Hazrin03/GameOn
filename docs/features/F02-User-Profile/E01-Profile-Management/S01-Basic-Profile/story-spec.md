# Story: Edit Basic Profile
**ID:** F02-E01-S01

## User Story
As a user, I want to customize my avatar and bio so that other players know who I am.

## Functional Requirements
1.  **Fields:** Avatar (Image Upload), Bio (Text), Gender (Select).
2.  **Storage:** Upload images to S3/Storage bucket.
3.  **Logic:** Auto-save or clear "Save" button confirmation.

## UX Requirements
-   **Interaction:** Click-to-edit fields.
-   **Feedback:** Spinner on image upload. Toast "Profile Saved" on success.
-   **Mobile:** Avatar tap triggers native file picker.
