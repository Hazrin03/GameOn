# Data Model: Matchmaking

## Database Schema (Supabase Postgres)

### Table: `public.lobbies`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | uuid | PK, default gen_random_uuid() | Unique Lobby ID. |
| `host_id` | uuid | FK -> `users.id` | Owner/Creator. |
| `game_id` | text | NOT NULL | e.g., 'valorant' (Matches F02 constants). |
| `title` | text | NOT NULL | "Gold Rank Grinding". |
| `description` | text | | Optional details. |
| `requirements` | jsonb | DEFAULT `{}` | e.g. `{'rank_min': 'Gold', 'mic': true}`. |
| `status` | text | DEFAULT 'open' | 'open', 'full', 'in_game', 'closed'. |
| `max_players` | int | DEFAULT 5 | |
| `created_at` | timestamptz | DEFAULT now() | |
| `updated_at` | timestamptz | DEFAULT now() | Heartbeat/Activity. |

### Table: `public.lobby_members`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | uuid | PK | |
| `lobby_id` | uuid | FK -> `lobbies.id` (CASCADE) | |
| `user_id` | uuid | FK -> `users.id` | |
| `joined_at` | timestamptz | DEFAULT now() | |
| `role` | text | DEFAULT 'member' | 'host', 'member'. |

## RLS Policies

### `public.lobbies`
- **Select**: Public (for Discovery).
- **Insert**: Authenticated Users (Create Lobby).
- **Update**: Host Only (`auth.uid() = host_id`).
- **Delete**: Host Only.

### `public.lobby_members`
- **Select**: Public.
- **Insert**: Authenticated (Join). Check `lobby_id` is not full.
- **Delete**: Self (Leave) OR Host (Kick).

## Realtime
- Enable Realtime on `lobbies` and `lobby_members`.
