# Data Model: User Profile

## Database Schema (Supabase Postgres)

### Table: `public.users` (Update)

Existing table from F01. Add new columns:

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `bio` | text | max 500 chars | User biography. |
| `location` | text | NULL | City/Timezone (optional). |
| `genres` | text[] | DEFAULT `{}` | Array of preferred genres (e.g. `['FPS', 'RPG']`). |
| `updated_at` | timestamptz | | Trigger updates this. |

### Table: `public.game_identities` (New)

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | uuid | PK, default gen_random_uuid() | Unique ID. |
| `user_id` | uuid | FK -> `public.users.id` (CASCADE) | Owner. |
| `platform` | text | NOT NULL | e.g., 'Steam', 'Riot', 'Discord'. |
| `handle` | text | NOT NULL | e.g., 'Player#1234'. |
| `created_at` | timestamptz | DEFAULT now() | |

## Storage

### Bucket: `avatars`

- **Public**: true
- **Max File Size**: 2MB
- **Allowed MIME Types**: `image/jpeg`, `image/png`, `image/webp`

## RLS Policies

### `public.users` (Existing)
- Allow `UPDATE` for `bio`, `location`, `genres` where `auth.uid() = id`.

### `public.game_identities`
- **Select**: Public (everyone sees linked accounts).
- **Insert/Update/Delete**: Owner only (`auth.uid() = user_id`).

### Storage: `avatars`
- **Select**: Public.
- **Insert/Update/Delete**: Owner only (`bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text`).
