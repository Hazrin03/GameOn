# GameOn - Gaming Matchmaking Platform

A modern platform for gamers to find verified teammates and build their gaming community.

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Mobile**: React Native (Expo), TypeScript
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL
- **Real-time**: Socket.io
- **Authentication**: JWT with refresh tokens

## Project Structure

```
gameon/
├── frontend/          # Next.js frontend application
├── backend/           # Express API server
├── mobile/            # Expo React Native mobile app
├── docs/              # Feature specifications and PRD
└── package.json       # Root package.json for running both apps
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database

### Installation

1. Install dependencies for all packages:
```bash
npm run install:all
```

2. Set up environment variables:

**Backend** (`backend/.env`):
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=gameon
DB_USER=postgres
DB_PASSWORD=postgres
JWT_SECRET=your-secret-key
PORT=3001
FRONTEND_URL=http://localhost:3000
```

**Frontend** (`frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

3. Create PostgreSQL database:
```sql
CREATE DATABASE gameon;
```

4. Run both frontend and backend:
```bash
npm run dev
```

Or run them separately:
```bash
# Frontend (port 3000)
npm run dev:frontend

# Backend (port 3001)
npm run dev:backend
```

## Features Implemented

### F01: Authentication & Onboarding
- ✅ User Registration (F01-E01-S01)
- ✅ User Login (F01-E01-S02)
- ✅ Token-Based Authentication System (Mobile)
- ⏳ Welcome Mission (F01-E02-S01) - Coming soon

### Mobile App
- ✅ Secure token storage with Expo SecureStore
- ✅ Automatic token refresh
- ✅ Auth context and hooks
- ✅ Protected routes component

## Development

The project follows the specifications in `docs/features/`. Each feature is broken down into Epics and Stories with detailed requirements.

## License

ISC

