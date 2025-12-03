# Research: Matchmaking System

## Decision 1: Realtime Strategy

**Decision**: Use Supabase Realtime (Postgres Changes).
**Rationale**:
- We need lobby updates (member joined, status changed) pushed to clients.
- Supabase provides this out-of-the-box by subscribing to `lobbies` table changes.
- Simplifies stack (no socket.io server needed).

## Decision 2: Lobby Data Structure

**Decision**: Single `lobbies` table with JSONB `requirements` and `members` array (or relational table).
**Refinement**: Use a relational `lobby_members` table.
**Rationale**:
- Relational is better for query performance (e.g., "Find lobbies where I am a member").
- Allows RLS on specific membership rows (e.g., kick member = delete row).
- `requirements` column in `lobbies` can be JSONB to store flexible game-specific criteria (Rank range, Roles needed) without rigid schema.

## Decision 3: Cleanup Strategy (Stale Lobbies)

**Decision**: Postgres Cron (pg_cron) or Passive Expiry.
**Rationale**:
- Users might close tab without leaving.
- Passive: Filter query `where updated_at > now() - interval '1 hour'`.
- Cron: Periodically delete old 'open' lobbies.
- **MVP Decision**: Passive filter + 'heartbeat' (update `updated_at` on actions).

## Decision 4: Filtering Logic

**Decision**: Client-side filtering for complex JSONB vs Server-side.
**Rationale**:
- Basic filters (Game ID, Region) on Server (SQL WHERE).
- Complex compatibility (Rank overlap) is easier to compute on Client initially or via Postgres Function if performance demands.
- **Selected**: Server-side SQL for Game ID/Region. Postgres Function `match_lobby(user_id)` for advanced scoring later. For now, basic SQL filters on JSONB keys.
