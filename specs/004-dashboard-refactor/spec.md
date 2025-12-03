# Feature Specification: Dashboard & Navigation Refactor

**Feature Branch**: `004-dashboard-refactor`  
**Created**: 2025-12-03  
**Status**: Draft  
**Input**: User description: "F04 dashboard refactor"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Streamlined Navigation (Priority: P1)

As a user, I want a consistent left-hand sidebar navigation so that I can easily access all features (Home, Matchmaking, Profile, Friends, Leaderboard) from anywhere in the application.

**Why this priority**: Improves user experience and reduces cognitive load by providing a predictable navigation structure. Essential for long-term scalability of features.

**Independent Test**: Can be tested by navigating to various pages and confirming the sidebar is present and functional, allowing seamless transitions between main sections.

**Acceptance Scenarios**:

1. **Given** I am on any main application page (Home, Find Match, Profile), **When** I look at the left side of the screen, **Then** I see a persistent sidebar with "GameOn" logo and navigation links for "Home", "Find Match", "Host Match", "Friends", "Leaderboard", and "Profile".
2. **Given** I click a link in the sidebar (e.g., "Find Match"), **When** the new page loads, **Then** the sidebar remains visible and functional.

### User Story 2 - Personalized Home Dashboard (Priority: P1)

As a user, I want to see my upcoming and past matches on my home dashboard so that I can quickly review my schedule and game history.

**Why this priority**: Provides immediate value and personalized content upon login, encouraging engagement with matchmaking features.

**Independent Test**: Can be tested by creating a match (or having one complete) and verifying it appears on the dashboard with preview information.

**Acceptance Scenarios**:

1. **Given** I am on the Home dashboard, **When** I have upcoming scheduled matches, **Then** I see a section listing these matches with game title, time, and opponent (if applicable).
2. **Given** I have previously completed matches, **When** I view the Home dashboard, **Then** I see a section showing these past matches with basic results.
3. **Given** I click on an upcoming/past match preview, **When** the match details page loads, **Then** I see detailed information about that match.
4. **Given** I have no upcoming or past matches, **When** I view the Home dashboard, **Then** I see a friendly message suggesting I find or host a match.

### User Story 3 - Enhanced Find Match (Priority: P1)

As a user, I want to see recommended lobbies directly on the Find Match page, with quick filters, so that I can quickly join a suitable game without going through a multi-step wizard unless needed.

**Why this priority**: Improves efficiency for common use cases while retaining advanced filtering options. Directly leverages F02 Game Profile data.

**Independent Test**: Can be tested by creating various lobbies (with different games/requirements) and verifying they appear in the recommended list (if compatible) or in the filterable list.

**Acceptance Scenarios**:

1. **Given** I navigate to the "Find Match" page, **When** the page loads, **Then** I see a section for "Recommended Lobbies" based on my game profiles.
2. **Given** I look above the recommended lobbies, **When** I see a row of buttons/dropdowns, **Then** I can quickly filter by "All Games", "Mobile Legends", "Valorant", etc.
3. **Given** I want more specific search options, **When** I click a "More Filter" button, **Then** the multi-step Find Match Wizard appears.
4. **Given** I use the quick filters, **When** the results update, **Then** only lobbies matching the filter criteria are shown.

### User Story 4 - Consistent Host Match (Priority: P2)

As a user, I expect the "Host Match" flow to be a dedicated wizard so that I can precisely define my lobby requirements and schedule.

**Why this priority**: Maintains the clarity and power of the advanced lobby creation from the previous iteration, ensuring hosts have full control.

**Independent Test**: Can be tested by navigating to the "Host Match" page and verifying the multi-step wizard is presented.

**Acceptance Scenarios**:

1. **Given** I click "Host Match" from the sidebar, **When** the page loads, **Then** the multi-step "Host Lobby" wizard appears.
2. **Given** I complete the wizard, **When** the lobby is created, **Then** I am redirected to my active lobby.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST implement a persistent left-hand sidebar navigation visible across all main authenticated views.
- **FR-002**: Sidebar MUST contain links for "Home", "Find Match", "Host Match", "Friends", "Leaderboard", and "Profile", with the "GameOn" logo at the top.
- **FR-003**: Home dashboard MUST display a section for "Upcoming Matches" (if any).
- **FR-004**: Home dashboard MUST display a section for "Past Matches" (if any).
- **FR-005**: "Find Match" page MUST display a "Recommended Lobbies" section, prioritizing lobbies compatible with the user's game profiles (F02).
- **FR-006**: "Find Match" page MUST provide quick filters (e.g., dropdown/buttons for games like Mobile Legends, Valorant).
- **FR-007**: "Find Match" page MUST include a "More Filter" button that launches the full multi-step Find Match Wizard.
- **FR-008**: "Host Match" page MUST present the multi-step Host Match Wizard.
- **FR-009**: System MUST allow users to view match details by clicking on upcoming/past match previews (placeholder for future feature).

### Key Entities *(include if feature involves data)*

- **(No new core entities)**: This feature primarily refactors UI and interaction with existing data (User Profiles, Lobbies).
- **MatchHistory**: (Implicitly required for Home Dashboard, but actual data model defined in F05 Post-Game).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 95% of users successfully navigate between core application sections using the sidebar.
- **SC-002**: User time-on-page for Home dashboard increases by 15% due to relevant content.
- **SC-003**: 70% of matches are initiated directly from "Recommended Lobbies" or quick filters on the "Find Match" page.
- **SC-004**: Matchmaking flow completion rate remains above 90% for both "Find" and "Host" paths.

## Assumptions

- User profiles and game profiles (F02) are robust and provide the necessary data for recommendations.
- Basic routing for /friends and /leaderboard will be in place (placeholder links).
- Match history data will eventually be available (F05) to populate the Home dashboard.

## Dependencies

- **F01-Auth-Onboarding**: User authentication.
- **F02-User-Profile**: Game profiles for recommendations.
- **F03-Matchmaking**: Lobby creation, joining, and listing functionality.
- **F05-Post-Game**: (Future) For populating past match data on the dashboard.
- **F06-Social-Progression**: (Future) For Friend List and Leaderboard functionality.

## Out of Scope

- Detailed implementation of "Friends" or "Leaderboard" (only navigation links).
- Actual game results calculation for "Past Matches" (only display placeholder).
- Complex AI for "Recommended Lobbies" (initial recommendation will be simple matching).