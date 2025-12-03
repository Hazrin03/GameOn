# Research: User Profile

## Decision 1: Data Model Strategy

**Decision**: Extend `public.users` for core profile data; Create `public.game_identities` for 1:N links.
**Rationale**:
- `bio`, `location`, `genres`: 1:1 with user. Keeping in `users` avoids joins for basic profile fetch.
- `game_identities`: Users can have multiple IDs (Steam, Riot, Discord). A separate table is cleaner and allows future indexing/verification status per ID.
- `genres`: Stored as `text[]` (Postgres Array) in `users`. Simple, efficient for MVP.

## Decision 2: Avatar Storage

**Decision**: Use Supabase Storage bucket named `avatars`.
**Rationale**:
- Standard Supabase pattern.
- RLS Policies:
    - READ: Public (everyone needs to see avatars).
    - WRITE: Authenticated User only (own folder/file).
- Path convention: `public/{user_id}/avatar.png` (auto-replace on update) or `public/{user_id}/{timestamp}.png` (cache busting).
- Decision: `public/{user_id}/avatar-{timestamp}.png` to handle cache busting while keeping folder clean (delete old before upload).

## Decision 3: Game ID Verification

**Decision**: Manual Text Fields (No Verification) per Spec.
**Rationale**: MVP requirement.
**Schema Implications**: `game_identities` table will have `platform` (text) and `handle` (text). No `verified_at` column needed yet.

## Decision 4: Frontend State Management

**Decision**: Use Server Actions for mutations; Fetch data in Server Component (Page).
**Rationale**: Next.js App Router standard.
**Forms**: `react-hook-form` + `zod` for validation (bio length, image size).
