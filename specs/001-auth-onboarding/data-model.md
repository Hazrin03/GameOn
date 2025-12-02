# Data Model: Auth & Onboarding

## Database Schema (Supabase Postgres)

### Table: `public.users`

Extends the default `auth.users` table.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | uuid | PK, FK -> `auth.users.id` | Matches Supabase Auth ID. |
| `username` | text | UNIQUE, NOT NULL | Display name (3-20 chars). |
| `full_name` | text | NULL | Optional real name. |
| `avatar_url` | text | NULL | URL to profile image. |
| `onboarding_status` | jsonb | DEFAULT `{...}` | Tracks Welcome Mission steps. |
| `created_at` | timestamptz | DEFAULT now() | Creation timestamp. |
| `updated_at` | timestamptz | DEFAULT now() | Last update timestamp. |

### JSONB Structure: `onboarding_status`

```json
{
  "steps": {
    "upload_avatar": boolean,
    "add_game": boolean,
    "verify_email": boolean
  },
  "dismissed": boolean,
  "completed": boolean
}
```

## RLS Policies

### `public.users`

1.  **Public Read Access**
    *   Action: `SELECT`
    *   Target: `public`
    *   Using: `true` (or restricted to specific fields if needed later)

2.  **Owner Write Access**
    *   Action: `UPDATE`
    *   Target: `authenticated`
    *   Using: `auth.uid() = id`
    *   Check: `auth.uid() = id`

3.  **System Insert Only**
    *   Action: `INSERT`
    *   Target: `service_role` (No public insert, handled by trigger)

## Trigger

*   **Event**: `AFTER INSERT ON auth.users`
*   **Function**: `public.handle_new_user()`
*   **Action**: Inserts row into `public.users` with `id`, `username` (from metadata).