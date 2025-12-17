# Research: Dashboard Refactor

## Decision 1: Sidebar Implementation

**Decision**: Use a fixed `aside` for desktop and a bottom/hamburger `nav` for mobile.
**Rationale**:
- Standard SaaS/Gaming app pattern (Discord, Steam).
- Persistent navigation reduces clicks.
- **Mobile**: A bottom tab bar is often better for mobile gaming apps than a hamburger menu. We will stick to a simple responsive sidebar (hidden or icon-only on mobile) for MVP to save time, or a bottom bar if easy.
- **Selected**: Fixed Sidebar (Desktop) + Bottom Navigation (Mobile).

## Decision 2: Home Dashboard Data

**Decision**: "Upcoming Matches" = Lobbies user is a member of (status: open/full). "Past Matches" = Lobbies user was a member of (status: closed/in_game).
**Rationale**:
- We don't have a separate `matches` table yet (F05).
- Leveraging `lobby_members` + `lobbies` table join is sufficient.
- **Filtering**:
    - Upcoming: `status IN ('open', 'full')`
    - Past: `status IN ('closed', 'in_game')` (Assuming 'in_game' is essentially past/active).

## Decision 3: Recommended Lobbies Logic

**Decision**: Simple tag matching (Game ID) first.
**Rationale**:
- Complex "Skill matching" is F03 scope (Compatibility Score).
- For F04 UI, "Recommended" simply means "Lobbies for games I have profiles for".
- **Query**: Fetch user's `game_identities` -> Extract `platform` (game IDs) -> Query `lobbies` where `game_id` is in that list.

## Decision 4: Quick Filter UX

**Decision**: Horizontal scrollable chips/pills for games.
**Rationale**:
- Space efficient.
- One click filtering.
- "More Filters" button opens the existing Wizard Modal (or navigates to the Wizard page). Since the Wizard is a page currently, navigating is easier.