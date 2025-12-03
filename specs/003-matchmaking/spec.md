# Feature Specification: Matchmaking System

**Feature Branch**: `003-matchmaking`  
**Created**: 2025-12-03  
**Status**: Draft  
**Input**: User description: "F03 matchmaking system"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find a Match (Priority: P1)

As a player looking for a squad, I want to find compatible teammates based on my game profile (Rank, Role, Style) so that we can play effectively together.

**Why this priority**: This is the core value proposition of GameOn. Without effective matchmaking, the detailed profiles created in F02 serve no functional purpose.

**Independent Test**: Can be tested by having two users with matching criteria (e.g., same Game, compatible Ranks) search for a match and be successfully paired or listed for each other.

**Acceptance Scenarios**:

1. **Given** a user selects a game (e.g., Valorant) to find a match, **When** they submit their search request, **Then** the system displays a list of other users or lobbies matching their Rank and Role preferences.
2. **Given** a user filters for "Mic Required", **When** the results load, **Then** only players/lobbies with "Mic: On" are shown.
3. **Given** a user is browsing matches, **When** they click "Join" or "Request", **Then** a notification is sent to the potential teammate/host.
4. **Given** no exact matches are found, **When** the search completes, **Then** the system suggests "Broaden your search" or shows partially matching candidates with clear indicators of what differs.

### User Story 2 - Create a Lobby (Priority: P1)

As a squad leader, I want to create a lobby with specific requirements (e.g., "Gold Rank, Need Healer") so that I can attract the right teammates.

**Why this priority**: Allows proactive users to organize teams rather than just passively searching. Essential for the "Host Mechanics" aspect of the feature.

**Independent Test**: Can be tested by creating a lobby and verifying it appears in the "Find Match" list for other users with matching criteria.

**Acceptance Scenarios**:

1. **Given** a user creates a lobby for "Overwatch 2", **When** they set requirements (Rank: Gold, Role: Support), **Then** the lobby is created and allows users to join/apply.
2. **Given** a lobby is full, **When** another user tries to join, **Then** the system prevents entry and shows a "Full" status.
3. **Given** a host wants to manage the lobby, **When** they view the member list, **Then** they can kick members or promote them.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow users to search for teammates/lobbies based on the specific metadata fields defined in their Game Profile (F02) (e.g., Rank, Role, Server).
- **FR-002**: System MUST provide a "Create Lobby" interface where hosts can define game, mode, required rank range, and needed roles.
- **FR-003**: System MUST implement a compatibility scoring algorithm (0-100%) to sort search results by relevance.
- **FR-004**: System MUST support real-time or near-real-time updates for lobby status (Open, Full, In-Game).
- **FR-005**: System MUST allow users to filter search results by Voice Chat preference (Mic/No Mic) and Playstyle (Casual/Hardcore).
- **FR-006**: System MUST enforce that a user can only host or join one active lobby at a time.
- **FR-007**: System MUST implement a "Discovery-based" matchmaking model (Lobby List) where users browse and join active lobbies, rather than an automatic queue.
- **FR-008**: System MUST provide a "Filter by Game" dropdown in the matchmaking interface, populated dynamically from the supported game list defined in F02 (e.g., Overwatch, Valorant, Mobile Legends).

### Key Entities *(include if feature involves data)*

- **Lobby**: Represents a group of players looking for more members. Attributes: GameID, HostID, Title, Requirements (JSONB), Members, Status.
- **MatchRequest**: A user's active search intent (if using automatic matching) or an application to join a lobby.
- **CompatibilityScore**: Calculated metric between a User/Lobby and a Searcher.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users find a compatible match or lobby within 60 seconds of starting a search.
- **SC-002**: 80% of created lobbies usually fill up (reach desired member count) within 5 minutes.
- **SC-003**: "Join Request" latency is under 200ms to prevent race conditions in filling slots.
- **SC-004**: Search queries return results sorted by compatibility score by default.

## Assumptions

- Users have already set up their Game Profiles (F02) before attempting to match.
- Game metadata structure (ranks, roles) matches the constants defined in F02.
- Matchmaking is restricted to the platform (PC/Mobile) and Game Title selected; cross-game matching is not supported.

## Dependencies

- **F02-User-Profile**: Critical dependency. Matchmaking relies entirely on the structured data (Game Profiles) created in F02.
- **Real-time Service**: Supabase Realtime or similar is needed for lobby updates (FR-004).

## Out of Scope

- In-game integration (launching the game directly from the app).
- Voice/Video chat within the web app (users act on the match by adding each other in-game or Discord).
- Skill rating adjustments (updating ranks based on match outcome - handled in F05 Post-Game).