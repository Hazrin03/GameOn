# Quickstart: User Profile

## Prerequisites

1.  **F01 Setup**: Completed (Auth & Onboarding).
2.  **Storage Bucket**: Create a new public bucket named `avatars` in Supabase Dashboard -> Storage.

## Database Setup

1.  Go to Supabase SQL Editor.
2.  Run `specs/002-user-profile/contracts/schema.sql`.

## Verification

1.  **Log in** as a test user.
2.  Navigate to `/profile` (we will create this).
3.  **Edit Bio**: Enter text and save. Check `public.users` table.
4.  **Upload Avatar**: Upload an image. Check `avatars` bucket folder `{user_id}/...`.
5.  **Add Game ID**: Add "Steam: Gamer1". Check `public.game_identities` table.
