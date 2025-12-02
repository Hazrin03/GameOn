# GameOn Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Database Setup

#### Option A: Using PostgreSQL (Recommended)

1. Install PostgreSQL if you haven't already
2. Create a new database:
```sql
CREATE DATABASE gameon;
```

3. Create a `.env` file in the `backend/` directory:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=gameon
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your-super-secret-jwt-key-change-this
PORT=3001
FRONTEND_URL=http://localhost:3000
```

4. The database tables will be created automatically when you start the backend server.

#### Option B: Using Docker (Alternative)

```bash
docker run --name gameon-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=gameon \
  -p 5432:5432 \
  -d postgres:15
```

### 3. Frontend Setup

Create a `.env.local` file in the `frontend/` directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 4. Run the Application

Start both frontend and backend:
```bash
npm run dev
```

Or run them separately:
```bash
# Terminal 1 - Frontend (http://localhost:3000)
npm run dev:frontend

# Terminal 2 - Backend (http://localhost:3001)
npm run dev:backend
```

### 5. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Health Check: http://localhost:3001/health

## Features Status

### ✅ Completed
- User Registration (F01-E01-S01)
- User Login (F01-E01-S02)
- Database schema and connection
- Project structure setup

### ⏳ In Progress
- Welcome Mission (F01-E02-S01)

### 📋 Planned
- User Profile Management (F02)
- Matchmaking System (F03)
- Lobby Room (F04)
- Post-Game Ratings (F05)
- Social Features (F06)

## Testing the Authentication

1. Navigate to http://localhost:3000
2. Click "Get Started" to register a new account
3. Fill in the registration form:
   - Email: test@example.com
   - Username: testuser
   - Password: password123 (min 8 chars)
   - Gender: Select any option
4. After registration, you'll be redirected to onboarding
5. You can also test login at http://localhost:3000/auth/login

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check your `.env` file has correct credentials
- Verify the database `gameon` exists

### Port Already in Use
- Change the PORT in backend `.env` file
- Update NEXT_PUBLIC_API_URL in frontend `.env.local` accordingly

### Module Not Found Errors
- Run `npm run install:all` again
- Delete `node_modules` and reinstall if needed

