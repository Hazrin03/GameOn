# Research: Authentication & Onboarding Feature

**Feature**: 001-auth-onboarding  
**Date**: 2025-01-27  
**Purpose**: Resolve technical decisions and document design rationale

## Research Summary

All technical decisions have been made based on existing project infrastructure and industry best practices. No additional research required beyond consolidating existing patterns.

## Design Decisions

### 1. Username Validation Rules

**Decision**: Username must be 3-20 characters, containing only alphanumeric characters (a-z, A-Z, 0-9), underscores (_), and hyphens (-), with no spaces allowed.

**Rationale**: 
- Balances security (no spaces/special chars that could cause issues) with user-friendliness (allows underscores and hyphens for readability)
- Common pattern in gaming platforms (Steam, Discord, Xbox)
- Prevents SQL injection risks, URL encoding issues, and display problems
- 3-20 character length provides reasonable uniqueness while remaining memorable

**Alternatives Considered**:
- Alphanumeric only: Too restrictive, limits user creativity
- More special characters (dots, plus signs): Increases complexity and potential security/parsing issues
- Case-insensitive storage: Increases complexity without significant benefit

**Implementation**: Regex pattern: `/^[a-zA-Z0-9_-]{3,20}$/`

---

### 2. Network Error Recovery Strategy

**Decision**: Automatic retry up to 2 times in background, then show manual "Retry" button.

**Rationale**:
- Automatic retries handle transient network issues (packet loss, temporary server overload)
- 2 retries provide good balance between user experience and server load
- Manual retry gives users control after automatic attempts fail
- Prevents infinite retry loops while maintaining resilience

**Alternatives Considered**:
- No automatic retry: Poor UX, requires manual intervention for transient failures
- Exponential backoff: More complex, not necessary for simple retry scenario
- More than 2 retries: Increases server load and wait time unnecessarily

**Implementation**: 
- Use Axios interceptors for automatic retry
- Exponential backoff: 1s, 2s delays between retries
- Store form data temporarily to enable seamless retry

---

### 3. Welcome Mission State Management

**Decision**: Modal shows completion message/celebration when all steps done, then becomes hidden but retrievable from dashboard.

**Rationale**:
- Completion celebration provides positive reinforcement (gamification)
- Hidden after completion prevents UI clutter
- Retrievable allows users to review progress if needed
- Maintains state persistence across sessions

**Alternatives Considered**:
- Permanent dismissal: Users lose ability to review onboarding steps
- Always visible when incomplete: Creates persistent nagging UI element
- Deleted after completion: Removes valuable reference material

**Implementation**:
- Store mission progress in database (welcome_mission_progress table)
- Track step completion: UploadAvatar, AddGame, Verify
- Modal state: visible, dismissed, completed
- Home dashboard has "View Welcome Mission" button when hidden

---

### 4. Session Refresh Pattern

**Decision**: Automatically refresh expired sessions in background using refresh token, only redirect to login if refresh fails.

**Rationale**:
- Seamless user experience - no interruption during active use
- Industry standard practice (JWT refresh token pattern)
- Background refresh is invisible to user
- Redirect only on failure (refresh token expired/revoked) provides clear security boundary

**Alternatives Considered**:
- Immediate logout on expiration: Poor UX, disrupts user workflow
- Warning before expiration: Adds complexity, may not be necessary for 15-minute tokens
- Limited functionality mode: Complex to implement, unclear user experience

**Implementation**:
- Axios/Fetch interceptor catches 401 responses
- Attempt refresh token exchange automatically
- Update access token and retry original request
- If refresh fails, clear tokens and redirect to login

---

### 5. Form Validation Approach

**Decision**: Client-side validation for immediate feedback, server-side validation for security.

**Rationale**:
- Client-side provides instant feedback (meets SC-009: <1 second)
- Server-side prevents malicious requests and ensures data integrity
- Dual validation provides defense in depth
- Inline validation errors improve UX (FR-017)

**Alternatives Considered**:
- Server-only validation: Slower feedback, poor UX
- Client-only validation: Security risk, can be bypassed
- Async validation on blur: More complex, unnecessary for simple fields

**Implementation**:
- Client: Real-time validation using regex/validators on input change
- Server: Validate all inputs in route handlers before processing
- Return specific error messages for each validation failure
- Display errors inline near form fields

---

## Technology Choices

### Existing Stack (No Changes Required)

- **Backend**: Node.js + Express + TypeScript
  - Proven stack for REST APIs
  - TypeScript provides type safety
  - Express middleware supports authentication patterns
  
- **Database**: PostgreSQL
  - ACID compliance for user data
  - Excellent JSON support if needed
  - Robust indexing for email/username lookups

- **Frontend**: Next.js 14 + React + TypeScript
  - Server-side rendering for performance
  - App Router for modern routing
  - TypeScript for type safety

- **Mobile**: React Native (Expo)
  - Cross-platform development
  - SecureStore for token storage
  - Existing infrastructure in place

### Security Libraries

- **bcrypt** (v5.1.1): Industry-standard password hashing
- **jsonwebtoken** (v9.0.2): JWT token generation and verification
- **crypto** (Node.js built-in): Cryptographically secure random token generation

---

## Integration Patterns

### API Client Pattern

**Pattern**: Axios interceptors for token attachment and automatic refresh

```typescript
// Request interceptor: Attach token
axios.interceptors.request.use(config => {
  const token = getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor: Handle 401 and refresh
axios.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) {
      const newToken = await refreshToken()
      if (newToken) {
        error.config.headers.Authorization = `Bearer ${newToken}`
        return axios.request(error.config)
      }
    }
    return Promise.reject(error)
  }
)
```

**Rationale**: Centralized token management, automatic retry, clean separation of concerns.

---

### Database Migration Pattern

**Pattern**: SQL migrations executed on server startup (existing pattern)

**Rationale**: 
- Existing codebase uses CREATE TABLE IF NOT EXISTS pattern
- Simple and sufficient for MVP
- Can migrate to proper migration tooling later if needed

---

## Performance Considerations

### Database Optimization

- Indexes on `users.email` and `users.username` (already in place)
- Index on `refresh_tokens.token` for fast lookups
- Index on `refresh_tokens.user_id` for user token queries

### Caching Strategy

- No caching for authentication endpoints (security requirement)
- Session state managed via JWT tokens (stateless)
- Welcome mission progress cached in user session (optional optimization)

---

## Security Considerations

### Password Security

- **Hashing**: bcrypt with salt rounds (10 rounds standard)
- **Storage**: Never store plain text passwords
- **Validation**: Minimum 8 characters enforced

### Token Security

- **Access Tokens**: Short-lived (15 minutes) to limit exposure
- **Refresh Tokens**: Long-lived (30 days) but revocable
- **Storage**: 
  - Web: localStorage (Remember Me) or sessionStorage
  - Mobile: Expo SecureStore (encrypted)
- **Transmission**: HTTPS required in production

### Input Validation

- **SQL Injection**: Parameterized queries (pg library handles)
- **XSS**: React escapes by default, but sanitize user inputs
- **CSRF**: JWT tokens in Authorization header (not cookies)

---

## Open Questions Resolved

✅ Username validation rules - Decided  
✅ Network retry strategy - Decided  
✅ Welcome mission completion behavior - Decided  
✅ Session refresh pattern - Decided  
✅ Form validation approach - Decided  

---

## References

- [JWT Best Practices](https://datatracker.ietf.org/doc/html/rfc8725)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [bcrypt Documentation](https://github.com/kelektiv/node.bcrypt.js)
- [Next.js Authentication Patterns](https://nextjs.org/docs/authentication)

---

**Research Status**: ✅ Complete  
**All technical decisions resolved**: Yes  
**Ready for Phase 1**: Yes

