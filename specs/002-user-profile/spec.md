# Feature Specification: User Profile Creation & Management

**Feature Branch**: `002-user-profile`  
**Created**: 2025-12-02  
**Status**: Draft  
**Input**: User description: "F02 creating user profile"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Profile Setup (Priority: P1)

As a newly registered user, I want to set up my public profile with a bio, avatar, and preferred gaming genres so that others can know who I am.

**Why this priority**: This is the immediate next step after registration (and part of the "Welcome Mission" in F01). It personalizes the user experience and is a prerequisite for social interaction.

**Independent Test**: Can be tested by a user logging in, navigating to the profile settings, and successfully saving their bio, avatar, and genre preferences.

**Acceptance Scenarios**:

1. **Given** a logged-in user on the profile editing page, **When** they enter a bio (up to 500 chars) and save, **Then** the profile updates and displays the new bio.
2. **Given** a user wants to set their avatar, **When** they upload a valid image file (JPG/PNG, <2MB), **Then** the system updates their profile picture.
3. **Given** a user is setting preferences, **When** they select multiple gaming genres (e.g., FPS, RPG), **Then** these are saved and displayed on their profile.
4. **Given** a user attempts to save invalid data (e.g., too long bio), **When** they submit, **Then** an error message explains the validation failure.

### User Story 2 - Linking Game Accounts (Priority: P2)

As a player, I want to link my external gaming IDs (e.g., Riot ID, Steam ID) to my profile so that teammates can easily add me in-game.

**Why this priority**: Facilitates the core value proposition of "finding a squad" by reducing friction in adding friends on game platforms.

**Independent Test**: Can be tested by adding a new game account entry (Platform + ID) and verifying it appears on the public profile.

**Acceptance Scenarios**:

1. **Given** a user on their profile page, **When** they add a new game identity (e.g., selecting "Valorant" and entering "Player#1234"), **Then** the system saves and displays this ID.
2. **Given** a user has linked an account, **When** they choose to remove it, **Then** it is permanently removed from their profile.
3. **Given** a user enters an empty or invalid format ID (if validation possible), **When** they try to save, **Then** the system rejects it with a helpful message.

### User Story 3 - Viewing Public Profiles (Priority: P2)

As a user looking for teammates, I want to view another user's profile to see their stats, reputation, and shared interests.

**Why this priority**: Enable social discovery and trust-building before committing to a game session.

**Independent Test**: Can be tested by navigating to another user's profile URL and verifying all public information (Avatar, Bio, Game IDs, Reputation) is visible, while private info (email) is hidden.

**Acceptance Scenarios**:

1. **Given** I click on a user's name in a lobby or list, **When** the profile page loads, **Then** I see their Username, Avatar, Bio, Reputation Score, and Linked Game IDs.
2. **Given** I am viewing a profile, **When** I check for sensitive info, **Then** I do NOT see their email address or password hash.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow authenticated users to update their display name (if distinct from username), bio, and location/timezone.
- **FR-002**: System MUST allow users to upload and crop/resize a profile avatar image.
- **FR-003**: System MUST support selecting preferred gaming genres from a predefined list.
- **FR-004**: System MUST allow users to add, edit, and remove external game identifiers (Platform + Handle/ID).
- **FR-005**: System MUST validate that bio text does not exceed 500 characters.
- **FR-006**: System MUST provide a public profile view accessible via a unique URL or user ID.
- **FR-007**: System MUST hide sensitive account details (email, security settings) from the public profile view.
- **FR-008**: System MUST store game identifiers as manual text fields without external verification (for this MVP).

### Key Entities *(include if feature involves data)*

- **UserProfile**: Extension of the User account, containing public info (Bio, Avatar URL, Timezone).
- **GameIdentity**: Link between a User and a Game Platform (Platform Name, In-Game Handle/ID).
- **GenrePreference**: Many-to-many relationship between Users and Game Genres.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 70% of new users complete their profile (Bio + Avatar) within 24 hours of registration.
- **SC-002**: Users can update their profile information and see changes reflected in under 2 seconds.
- **SC-003**: Profile images are optimized and load in under 500ms on standard 4G connections.
- **SC-004**: 50% of active users have at least one linked game identity.

## Assumptions

- Users have valid image files for avatars.
- Predefined list of genres is managed by system administrators.
- Users are responsible for the accuracy of their manual game ID entries (unless verification is clarified).
- Storage for images is available (e.g., Supabase Storage buckets).

## Dependencies

- **F01-Auth-Onboarding**: Must be completed to have users who can create profiles.
- **Storage Service**: Required for hosting user avatars.

## Out of Scope

- Friend system / Social Graph (Separate feature).
- Reputation/Rating system logic (Separate feature, only display is in scope).
- Team/Clan management.
- Real-time status (Online/Offline) logic.