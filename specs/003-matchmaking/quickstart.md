# Quickstart: Matchmaking

## Prerequisites

1.  **F02 Setup**: Game Profiles must be working.
2.  **Database**: Run `specs/003-matchmaking/contracts/schema.sql`.

## Verification

1.  **Create Lobby**:
    *   Navigate to `/lobbies`.
    *   Click "Create Lobby".
    *   Select Game (e.g. "Valorant") and set Requirements.
    *   Verify Lobby is created and you are redirected to `/lobby/[id]`.
    *   Verify `lobbies` table has new row.
    *   Verify `lobby_members` has you as 'host'.

2.  **Discovery**:
    *   Open Incognito window (User B).
    *   Go to `/lobbies`.
    *   Filter by "Valorant".
    *   Verify the new lobby appears.

3.  **Join**:
    *   User B clicks "Join".
    *   Verify User B appears in `/lobby/[id]` member list (Realtime update for Host).
