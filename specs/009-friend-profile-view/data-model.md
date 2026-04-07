# Data Model: View Friend Profile

**Feature**: `009-friend-profile-view`

## Existing Entities (Read-Only Access Required)

### User (public.users)
- **Fields**: `id`, `username`, `avatar_url`, `level`, `xp`, `bio`, `created_at`
- **Access**: Publicly readable (or readable by authenticated users) for profile display.

### Game Identity (public.game_identities)
- **Fields**: `user_id`, `provider` (steam/riot), `provider_account_id`, `profile_data`
- **Access**: Readable by authenticated users.

### User Achievement (public.user_achievements)
- **Fields**: `user_id`, `achievement_id`, `unlocked_at`
- **Access**: Readable by authenticated users.

### Friendship (public.friendships)
- **Fields**: `user_id_1`, `user_id_2`, `status`
- **Usage**: Used to determine the relationship state between the viewer and the profile owner.

## New Types (Frontend)

### RelationshipStatus
Enum or Union Type for UI logic:
- `'self'`
- `'friend'`
- `'stranger'`
- `'pending_sent'`
- `'pending_received'`
- `'blocked'`
