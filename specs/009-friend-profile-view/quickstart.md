# Quickstart: View Friend Profile

**Feature**: `009-friend-profile-view`

## Overview
Implement a public profile page `/profile/[userId]` that allows users to view other players' stats and manage their friendship status.

## Steps

### 1. Component Refactoring
- [ ] Extract `EditableProfileHeader` parts into a read-only `ProfileHeader`.
- [ ] Extract `GameProfileManager` list view into `GameProfileList` (read-only).
- [ ] Ensure `BadgeGrid` is reusable (it likely already is).

### 2. Implementation
- [ ] Create `frontend/src/app/(protected)/profile/[userId]/page.tsx`.
- [ ] Implement `getProfileData(userId)` fetcher (User + Identities + Achievements).
- [ ] Implement `getRelationshipStatus(currentUserId, targetUserId)` helper.
- [ ] Assemble the page using the refactored components.
- [ ] Add the "Action Button" (Add/Remove/Block) based on relationship status.

### 3. Integration
- [ ] Update `FriendCard` to link to `/profile/[userId]`.
- [ ] Update `LobbyMemberRow` (and other user lists) to link to the profile.

## Verification
- Visit `/profile/[friend_id]` -> Should see Friend UI.
- Visit `/profile/[stranger_id]` -> Should see "Add Friend" button.
- Visit `/profile/[my_id]` -> Should redirect to `/profile` OR show "Edit" button.
