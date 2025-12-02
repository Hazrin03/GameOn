# GameOn Mobile App

React Native mobile application built with Expo for the GameOn gaming matchmaking platform.

## Features

- **Token-Based Authentication**: Secure JWT token management with automatic refresh
- **Secure Storage**: Tokens stored using Expo SecureStore
- **Auto Token Refresh**: Automatic token refresh on expiration
- **Auth Context**: Global authentication state management

## Setup

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator (for Mac) or Android Emulator

### Installation

```bash
cd mobile
npm install
```

### Configuration

Update the API URL in `app.json`:

```json
{
  "extra": {
    "apiUrl": "http://your-backend-url:3001"
  }
}
```

For Android emulator, use `http://10.0.2.2:3001` instead of `localhost`.

### Running the App

```bash
# Start Expo development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## Authentication Flow

1. **Login/Register**: User authenticates and receives `accessToken` and `refreshToken`
2. **Token Storage**: Tokens stored securely using Expo SecureStore
3. **API Requests**: Access token automatically attached to all API requests
4. **Token Refresh**: On 401 errors, refresh token is used to get new access token
5. **Logout**: All tokens cleared from secure storage

## Usage Example

```typescript
import { useAuth } from '../hooks/useAuth'
import { api } from '../utils/api'

function MyComponent() {
  const { user, login, logout, isAuthenticated } = useAuth()

  const handleLogin = async () => {
    try {
      await login('user@example.com', 'password')
    } catch (error) {
      console.error('Login failed:', error)
    }
  }

  const fetchData = async () => {
    try {
      const data = await api.get('/api/some-endpoint')
      console.log(data)
    } catch (error) {
      console.error('API error:', error)
    }
  }

  return (
    // Your component JSX
  )
}
```

## Project Structure

```
mobile/
├── src/
│   ├── services/
│   │   └── authService.ts      # Authentication service
│   ├── contexts/
│   │   └── AuthContext.tsx      # Auth context provider
│   ├── hooks/
│   │   └── useAuth.ts           # Auth hook
│   └── utils/
│       └── api.ts               # API client utilities
├── app.json                      # Expo configuration
└── package.json
```

## Security Notes

- Tokens are stored using Expo SecureStore (encrypted storage)
- Access tokens are short-lived (15 minutes)
- Refresh tokens are long-lived (30 days) but can be revoked
- Automatic token refresh prevents user interruption
- Tokens are cleared on logout

