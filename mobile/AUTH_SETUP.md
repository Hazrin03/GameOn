# Token-Based Authentication System for GameOn Expo App

## Overview

This document describes the token-based authentication system implemented for the GameOn Expo mobile application. The system uses JWT (JSON Web Tokens) with access and refresh tokens for secure authentication.

## Architecture

### Backend Components

1. **Access Tokens**: Short-lived (15 minutes) JWT tokens for API authentication
2. **Refresh Tokens**: Long-lived (30 days) tokens stored in database for token refresh
3. **Token Refresh Endpoint**: `/api/auth/refresh` - Generates new access tokens
4. **Token Verification Endpoint**: `/api/auth/verify` - Validates current token
5. **Logout Endpoint**: `/api/auth/logout` - Revokes refresh tokens

### Mobile App Components

1. **AuthService** (`src/services/authService.ts`): Core authentication service
   - Handles login, register, logout
   - Manages token storage using Expo SecureStore
   - Automatic token refresh on 401 errors
   - API client with interceptors

2. **AuthContext** (`src/contexts/AuthContext.tsx`): React context for global auth state
   - Provides user state, loading state, authentication status
   - Exposes login, register, logout functions
   - Auto-initializes on app start

3. **useAuth Hook** (`src/hooks/useAuth.ts`): Convenience hook for accessing auth context

4. **API Utilities** (`src/utils/api.ts`): Helper functions for authenticated API calls

## Token Flow

### 1. Login/Registration Flow

```
User → Login/Register → Backend
                         ↓
                    Generate Access Token (15min)
                    Generate Refresh Token (30 days)
                    Store Refresh Token in DB
                         ↓
                    Return tokens + user data
                         ↓
Mobile App → Store tokens in SecureStore
          → Store user data
          → Update auth context
```

### 2. API Request Flow

```
App → API Request → AuthService Interceptor
                         ↓
                    Attach Access Token to header
                         ↓
                    Backend validates token
                         ↓
                    Return response or 401
```

### 3. Token Refresh Flow

```
API Request → 401 Unauthorized
                 ↓
            Refresh Token Interceptor
                 ↓
            Get Refresh Token from storage
                 ↓
            POST /api/auth/refresh
                 ↓
            Backend validates refresh token
                 ↓
            Generate new Access Token
                 ↓
            Store new Access Token
                 ↓
            Retry original request
```

### 4. Logout Flow

```
User → Logout → AuthService
                    ↓
               POST /api/auth/logout (revoke refresh token)
                    ↓
               Clear all tokens from SecureStore
                    ↓
               Clear user data
                    ↓
               Update auth context
```

## Security Features

1. **Secure Storage**: Tokens stored using Expo SecureStore (encrypted)
2. **Short-Lived Access Tokens**: 15-minute expiry reduces exposure window
3. **Refresh Token Rotation**: Refresh tokens can be revoked server-side
4. **Automatic Token Refresh**: Seamless user experience without re-login
5. **Token Validation**: Server-side verification on each request

## Usage Examples

### Basic Authentication

```typescript
import { useAuth } from './hooks/useAuth'

function LoginScreen() {
  const { login, isLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleLogin = async () => {
    try {
      await login(email, password)
      // Navigation handled by app
    } catch (error) {
      alert(error.message)
    }
  }

  return (
    // Login form UI
  )
}
```

### Protected Routes

```typescript
import { ProtectedRoute } from './components/ProtectedRoute'

function App() {
  return (
    <AuthProvider>
      <ProtectedRoute>
        <MainApp />
      </ProtectedRoute>
    </AuthProvider>
  )
}
```

### Making Authenticated API Calls

```typescript
import { api } from './utils/api'

async function fetchUserProfile() {
  try {
    const profile = await api.get('/api/user/profile')
    return profile
  } catch (error) {
    console.error('Failed to fetch profile:', error)
  }
}
```

### Accessing User Data

```typescript
import { useAuth } from './hooks/useAuth'

function ProfileScreen() {
  const { user, refreshUser } = useAuth()

  useEffect(() => {
    // Refresh user data periodically
    refreshUser()
  }, [])

  return (
    <View>
      <Text>Welcome, {user?.username}</Text>
      <Text>Level: {user?.level}</Text>
      <Text>XP: {user?.xp}</Text>
    </View>
  )
}
```

## API Endpoints

### POST /api/auth/register
Register a new user.

**Request:**
```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123",
  "gender": "male"
}
```

**Response:**
```json
{
  "success": true,
  "accessToken": "eyJhbGc...",
  "refreshToken": "abc123...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "username",
    "verificationStatus": "unverified",
    "xp": 0,
    "level": 1
  }
}
```

### POST /api/auth/login
Login with email and password.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** Same as register

### POST /api/auth/refresh
Refresh access token.

**Request:**
```json
{
  "refreshToken": "abc123..."
}
```

**Response:**
```json
{
  "success": true,
  "accessToken": "eyJhbGc..."
}
```

### POST /api/auth/logout
Logout and revoke refresh token.

**Request:**
```json
{
  "refreshToken": "abc123..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### GET /api/auth/verify
Verify current access token and get user data.

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Response:**
```json
{
  "success": true,
  "valid": true,
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "username",
    "verificationStatus": "unverified",
    "xp": 0,
    "level": 1
  }
}
```

## Error Handling

The auth service handles various error scenarios:

- **Network Errors**: Returns user-friendly error messages
- **401 Unauthorized**: Automatically attempts token refresh
- **Token Expired**: Refreshes token and retries request
- **Invalid Credentials**: Returns specific error message
- **Server Errors**: Returns generic error message

## Best Practices

1. **Always use the auth context** for authentication state
2. **Use ProtectedRoute** for screens that require authentication
3. **Use the api utility** for all API calls (automatic token handling)
4. **Handle errors gracefully** with user-friendly messages
5. **Refresh user data periodically** to keep UI in sync
6. **Clear tokens on logout** to prevent unauthorized access

## Troubleshooting

### Tokens not persisting
- Ensure Expo SecureStore is properly configured
- Check device/simulator supports secure storage

### Token refresh failing
- Verify refresh token hasn't expired (30 days)
- Check backend refresh token endpoint is accessible
- Ensure refresh token wasn't revoked

### 401 errors on every request
- Check access token is being attached to requests
- Verify JWT_SECRET matches between client and server
- Check token expiration time

### User state not updating
- Call `refreshUser()` after token refresh
- Ensure AuthProvider wraps your app
- Check auth context is being used correctly

