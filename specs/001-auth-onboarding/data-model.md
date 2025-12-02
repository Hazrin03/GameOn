# Data Model: Authentication & Onboarding

**Feature**: 001-auth-onboarding  
**Date**: 2025-01-27  
**Database**: PostgreSQL

## Overview

This document defines the data model for the Authentication & Onboarding feature, including entities, relationships, validation rules, and state transitions.

## Entities

### User

Represents a registered user's identity in the GameOn platform.

**Table**: `users`

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | SERIAL | PRIMARY KEY | Unique user identifier |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | User's email address (lowercase) |
| `username` | VARCHAR(50) | UNIQUE, NOT NULL | Username (3-20 chars, alphanumeric + underscore/hyphen) |
| `password_hash` | VARCHAR(255) | NOT NULL | Bcrypt hashed password (never store plain text) |
| `gender` | VARCHAR(20) | NULL | User's gender selection |
| `verification_status` | VARCHAR(20) | DEFAULT 'unverified' | Status: 'unverified', 'pending', 'verified' |
| `reputation_score` | DECIMAL(3,2) | DEFAULT 0.00 | User's reputation score (0.00 to 5.00) |
| `xp` | INTEGER | DEFAULT 0 | User's experience points |
| `level` | INTEGER | DEFAULT 1 | User's current level |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Account creation timestamp |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Last update timestamp |

**Indexes**:
- `idx_users_email` on `email` - For fast email lookups
- `idx_users_username` on `username` - For fast username lookups

**Validation Rules**:
- Email: Must be valid email format, unique across all users, stored in lowercase
- Username: 3-20 characters, only alphanumeric (a-z, A-Z, 0-9), underscores (_), and hyphens (-), no spaces, unique across all users
- Password: Minimum 8 characters, hashed using bcrypt with 10 salt rounds
- Gender: Optional field, accepted values: 'male', 'female', 'other', 'prefer-not-to-say'

**State Transitions**:
- `verification_status`: 'unverified' → 'pending' → 'verified'
  - 'unverified': Initial state after registration
  - 'pending': After screenshot upload (future feature)
  - 'verified': After admin approval (future feature)

**Lifecycle**:
1. **Created**: On user registration (FR-001)
2. **Updated**: On profile changes, XP gain, level up
3. **Deleted**: Soft delete not implemented in this feature (out of scope)

---

### RefreshToken

Stores refresh tokens for token-based authentication, enabling session refresh without re-login.

**Table**: `refresh_tokens`

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | SERIAL | PRIMARY KEY | Unique token identifier |
| `user_id` | INTEGER | NOT NULL, FOREIGN KEY → users(id) ON DELETE CASCADE | Reference to user |
| `token` | VARCHAR(255) | UNIQUE, NOT NULL | Cryptographically secure random token (128 hex chars) |
| `expires_at` | TIMESTAMP | NOT NULL | Token expiration timestamp (30 days from creation) |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Token creation timestamp |
| `device_info` | VARCHAR(255) | NULL | Device/user-agent information for tracking |
| `is_revoked` | BOOLEAN | DEFAULT FALSE | Whether token has been revoked |

**Indexes**:
- `idx_refresh_tokens_token` on `token` - For fast token lookups during refresh
- `idx_refresh_tokens_user_id` on `user_id` - For user token queries

**Validation Rules**:
- Token: 128 character hex string (64 random bytes), cryptographically secure
- Expires_at: Must be in future, calculated as 30 days from creation
- User_id: Must reference existing user

**State Transitions**:
- `is_revoked`: FALSE → TRUE
  - FALSE: Active token, can be used for refresh
  - TRUE: Revoked token, cannot be used (set on logout or security incident)

**Lifecycle**:
1. **Created**: On successful login or registration (FR-006, FR-009)
2. **Used**: During token refresh operations (FR-010a)
3. **Revoked**: On explicit logout (FR-010b) or security event
4. **Expired**: Automatically invalid after 30 days
5. **Deleted**: CASCADE delete when user is deleted

**Cleanup Strategy**:
- Periodic cleanup job to remove expired tokens (optional, not in scope)

---

### WelcomeMissionProgress

Tracks user progress through the welcome mission onboarding steps.

**Table**: `welcome_mission_progress` (NEW - to be created)

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | SERIAL | PRIMARY KEY | Unique progress identifier |
| `user_id` | INTEGER | UNIQUE, NOT NULL, FOREIGN KEY → users(id) ON DELETE CASCADE | Reference to user (one-to-one) |
| `step_avatar_completed` | BOOLEAN | DEFAULT FALSE | Whether "Upload Avatar" step is completed |
| `step_game_completed` | BOOLEAN | DEFAULT FALSE | Whether "Add Game" step is completed |
| `step_verify_completed` | BOOLEAN | DEFAULT FALSE | Whether "Verify" step is completed |
| `is_dismissed` | BOOLEAN | DEFAULT FALSE | Whether user has dismissed the modal |
| `is_completed` | BOOLEAN | DEFAULT FALSE | Whether all 3 steps are completed |
| `completed_at` | TIMESTAMP | NULL | Timestamp when all steps were completed |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Progress record creation |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Last update timestamp |

**Indexes**:
- `idx_welcome_mission_user_id` on `user_id` - For fast user progress lookups

**Validation Rules**:
- User_id: Must reference existing user, unique (one progress record per user)
- Step booleans: Cannot be set to TRUE before prerequisites (future feature integration)

**State Transitions**:
- Individual steps: FALSE → TRUE (when user completes step)
- `is_dismissed`: FALSE → TRUE (when user dismisses modal)
- `is_completed`: FALSE → TRUE (when all 3 steps completed, sets `completed_at`)

**Computed Fields**:
- Progress count: `(step_avatar_completed ? 1 : 0) + (step_game_completed ? 1 : 0) + (step_verify_completed ? 1 : 0)`
- Progress percentage: `(progress_count / 3) * 100`

**Lifecycle**:
1. **Created**: On user registration (FR-011, FR-012) - automatically initialized
2. **Updated**: When user completes steps (FR-013), dismisses modal (FR-014), or retrieves modal (FR-015)
3. **Completed**: When all 3 steps done (FR-015a)
4. **Deleted**: CASCADE delete when user is deleted

---

## Relationships

### User → RefreshToken

**Type**: One-to-Many  
**Foreign Key**: `refresh_tokens.user_id → users.id`  
**Cascade**: ON DELETE CASCADE  
**Description**: A user can have multiple refresh tokens (one per device/session). When a user is deleted, all their refresh tokens are automatically deleted.

**Query Examples**:
- Get all active refresh tokens for a user: `SELECT * FROM refresh_tokens WHERE user_id = $1 AND is_revoked = FALSE AND expires_at > NOW()`
- Get user for a refresh token: `SELECT u.* FROM users u JOIN refresh_tokens rt ON u.id = rt.user_id WHERE rt.token = $1`

---

### User → WelcomeMissionProgress

**Type**: One-to-One  
**Foreign Key**: `welcome_mission_progress.user_id → users.id`  
**Cascade**: ON DELETE CASCADE  
**Description**: Each user has exactly one welcome mission progress record. Created automatically on registration.

**Query Examples**:
- Get welcome mission progress: `SELECT * FROM welcome_mission_progress WHERE user_id = $1`
- Get user with progress: `SELECT u.*, wmp.* FROM users u LEFT JOIN welcome_mission_progress wmp ON u.id = wmp.user_id WHERE u.id = $1`

---

## Database Schema Migration

### Migration SQL

```sql
-- Welcome Mission Progress table
CREATE TABLE IF NOT EXISTS welcome_mission_progress (
  id SERIAL PRIMARY KEY,
  user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  step_avatar_completed BOOLEAN DEFAULT FALSE,
  step_game_completed BOOLEAN DEFAULT FALSE,
  step_verify_completed BOOLEAN DEFAULT FALSE,
  is_dismissed BOOLEAN DEFAULT FALSE,
  is_completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for fast user lookups
CREATE INDEX IF NOT EXISTS idx_welcome_mission_user_id 
ON welcome_mission_progress(user_id);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_welcome_mission_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_welcome_mission_updated_at
  BEFORE UPDATE ON welcome_mission_progress
  FOR EACH ROW
  EXECUTE FUNCTION update_welcome_mission_updated_at();

-- Trigger to set is_completed when all steps are done
CREATE OR REPLACE FUNCTION check_welcome_mission_completion()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.step_avatar_completed = TRUE 
     AND NEW.step_game_completed = TRUE 
     AND NEW.step_verify_completed = TRUE 
     AND NEW.is_completed = FALSE THEN
    NEW.is_completed = TRUE;
    NEW.completed_at = CURRENT_TIMESTAMP;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_welcome_mission_completion
  BEFORE UPDATE ON welcome_mission_progress
  FOR EACH ROW
  EXECUTE FUNCTION check_welcome_mission_completion();
```

---

## Data Validation

### Client-Side Validation

**Email**:
- Format: RFC 5322 compliant email regex
- Real-time validation on input change
- Display error: "Please enter a valid email address"

**Username**:
- Format: `/^[a-zA-Z0-9_-]{3,20}$/`
- Real-time validation on input change
- Display error: "Username must be 3-20 characters and can only contain letters, numbers, underscores, and hyphens"
- Check uniqueness via API call on blur (debounced)

**Password**:
- Minimum length: 8 characters
- Real-time validation on input change
- Display error: "Password must be at least 8 characters"

### Server-Side Validation

All client-side validations must be re-validated on the server:

```typescript
// Username validation
const USERNAME_REGEX = /^[a-zA-Z0-9_-]{3,20}$/
if (!USERNAME_REGEX.test(username)) {
  return res.status(400).json({ error: 'Invalid username format' })
}

// Email validation
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
if (!EMAIL_REGEX.test(email.toLowerCase())) {
  return res.status(400).json({ error: 'Invalid email format' })
}

// Password validation
if (password.length < 8) {
  return res.status(400).json({ error: 'Password must be at least 8 characters' })
}
```

---

## Data Integrity Constraints

1. **Email Uniqueness**: Enforced by database UNIQUE constraint
2. **Username Uniqueness**: Enforced by database UNIQUE constraint
3. **Refresh Token Uniqueness**: Enforced by database UNIQUE constraint
4. **Welcome Mission Progress Uniqueness**: One record per user (UNIQUE constraint on user_id)
5. **Foreign Key Integrity**: All foreign keys enforce referential integrity with CASCADE delete

---

## Performance Considerations

### Indexes

- `users.email`: Critical for login lookups
- `users.username`: Critical for registration validation
- `refresh_tokens.token`: Critical for token refresh operations
- `refresh_tokens.user_id`: For user token management
- `welcome_mission_progress.user_id`: For progress lookups

### Query Optimization

- Use parameterized queries for all database operations
- Batch operations where possible (e.g., create user + welcome mission progress)
- Use transactions for multi-table operations

---

## Security Considerations

1. **Password Storage**: Never store plain text, always bcrypt hash
2. **Token Storage**: Refresh tokens stored securely, access tokens in memory only
3. **SQL Injection**: All queries use parameterized statements
4. **Input Sanitization**: Validate and sanitize all user inputs
5. **Email Lowercasing**: Store emails in lowercase to prevent duplicate accounts

---

**Data Model Status**: ✅ Complete  
**Ready for Implementation**: Yes

