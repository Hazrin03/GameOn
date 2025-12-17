# Quickstart: Dashboard Refactor

## Prerequisites

1.  **F03 Setup**: Must have lobbies and game profiles created.

## Verification

1.  **Sidebar**:
    *   Log in.
    *   Verify Sidebar appears on Left.
    *   Links: Home, Find, Host, Profile work.

2.  **Home Dashboard**:
    *   **Upcoming**: Join a lobby. Check Home. It should appear in "Upcoming".
    *   **Past**: (Simulate by closing a lobby via DB or Host action). Check Home. It should appear in "Past".

3.  **Find Match**:
    *   Go to "Find Match" via Sidebar.
    *   **Recommended**: Ensure lobbies for games you play (have profile for) appear at top.
    *   **Quick Filter**: Click "Valorant". Only Valorant lobbies show.
    *   **More Filter**: Click it -> Redirects to old Wizard flow.