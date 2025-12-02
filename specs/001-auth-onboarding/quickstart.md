# Quick Start Guide: Authentication & Onboarding Feature

**Feature**: 001-auth-onboarding  
**Date**: 2025-01-27  
**Purpose**: Get started quickly with implementing and testing the authentication and onboarding feature

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database running
- Git repository cloned and dependencies installed

## Setup Steps

### 1. Database Setup

The database schema is automatically created when the backend server starts. However, you can manually run the migration:

```sql
-- Connect to PostgreSQL
psql -U postgres -d gameon

-- Run the migration (or let the server auto-create on startup)
-- See data-model.md for complete SQL
```

**Verify tables exist**:
```sql
\dt  -- Should show: users, refresh_tokens, welcome_mission_progress
```

### 2. Backend Setup

**Environment Variables** (`backend/.env`):
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=gameon
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=3001
FRONTEND_URL=http://localhost:3000
```

**Start backend server**:
```bash
cd backend
npm install
npm run dev
```

**Verify backend is running**:
```bash
curl http://localhost:3001/health
# Should return: {"status":"ok","message":"GameOn API is running"}
```

### 3. Frontend Setup

**Environment Variables** (`frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

**Start frontend development server**:
```bash
cd frontend
npm install
npm run dev
```

**Verify frontend is running**:
- Open browser to http://localhost:3000
- Should see GameOn landing page

### 4. Mobile App Setup (Optional)

**Configuration** (`mobile/app.json`):
```json
{
  "extra": {
    "apiUrl": "http://localhost:3001"
  }
}
```

**Note**: For Android emulator, use `http://10.0.2.2:3001` instead of `localhost`.

**Start Expo development server**:
```bash
cd mobile
npm install
npm start
```

## Testing the Feature

### Manual Testing

#### 1. User Registration

**Test successful registration**:
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "password123",
    "gender": "male"
  }'
```

**Expected Response** (201):
```json
{
  "success": true,
  "message": "User registered successfully",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "abc123def456...",
  "user": {
    "id": 1,
    "email": "test@example.com",
    "username": "testuser",
    "gender": "male",
    "verificationStatus": "unverified",
    "xp": 0,
    "level": 1
  }
}
```

**Test validation errors**:
- Register with existing email → Should return 409
- Register with invalid username → Should return 400
- Register with short password → Should return 400

#### 2. User Login

**Test successful login**:
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Expected Response** (200):
```json
{
  "success": true,
  "message": "Login successful",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "def789ghi012...",
  "user": { ... }
}
```

**Test invalid credentials**:
- Login with wrong password → Should return 401

#### 3. Token Refresh

**Test token refresh**:
```bash
# First, get a refresh token from login/register
REFRESH_TOKEN="your-refresh-token-here"

curl -X POST http://localhost:3001/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d "{
    \"refreshToken\": \"$REFRESH_TOKEN\"
  }"
```

**Expected Response** (200):
```json
{
  "success": true,
  "accessToken": "new-access-token..."
}
```

#### 4. Token Verification

**Test token verification**:
```bash
ACCESS_TOKEN="your-access-token-here"

curl -X GET http://localhost:3001/api/auth/verify \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

**Expected Response** (200):
```json
{
  "success": true,
  "valid": true,
  "user": { ... }
}
```

#### 5. Welcome Mission Progress

**Get welcome mission progress**:
```bash
curl -X GET http://localhost:3001/api/auth/welcome-mission \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

**Update welcome mission progress**:
```bash
curl -X PUT http://localhost:3001/api/auth/welcome-mission \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "stepAvatarCompleted": true
  }'
```

### Frontend Testing

1. **Navigate to registration page**: http://localhost:3000/auth/register
2. **Fill in registration form**:
   - Email: test@example.com
   - Username: testuser
   - Password: password123
   - Gender: Select one
3. **Submit form** → Should see "Player 1 Ready!" message
4. **Redirect to onboarding** → Should see welcome mission modal
5. **Test login**: http://localhost:3000/auth/login

### Testing Validation Rules

**Username Validation**:
- ✅ Valid: `gamer123`, `user_name`, `test-user`
- ❌ Invalid: `ab` (too short), `user name` (space), `user@name` (invalid char)

**Password Validation**:
- ✅ Valid: `password123` (8+ chars)
- ❌ Invalid: `pass123` (too short)

**Email Validation**:
- ✅ Valid: `user@example.com`
- ❌ Invalid: `invalid-email`, `@example.com`

## Development Workflow

### Making Changes

1. **Update backend code** in `backend/src/`
2. **Backend auto-reloads** (tsx watch)
3. **Update frontend code** in `frontend/app/`
4. **Frontend hot-reloads** (Next.js dev server)
5. **Test changes** in browser or via API calls

### Database Changes

If you modify the database schema:

1. **Update** `backend/src/db/connection.ts` migration code
2. **Restart backend** server to apply migrations
3. **Or manually run** SQL in database

## Common Issues

### Issue: Database Connection Failed

**Solution**:
- Check PostgreSQL is running: `pg_isready`
- Verify `.env` file has correct credentials
- Check database exists: `psql -U postgres -l`

### Issue: Port Already in Use

**Solution**:
- Backend (3001): Change `PORT` in `.env`
- Frontend (3000): Change port in `package.json` script

### Issue: CORS Errors

**Solution**:
- Verify `FRONTEND_URL` in backend `.env` matches frontend URL
- Check CORS middleware in `backend/src/server.ts`

### Issue: JWT Token Invalid

**Solution**:
- Check `JWT_SECRET` is set in backend `.env`
- Verify token hasn't expired (15 minutes for access token)
- Use refresh token to get new access token

## Next Steps

1. ✅ Backend and frontend running
2. ✅ Database schema created
3. ✅ Test registration and login
4. 📝 Implement Welcome Mission UI component
5. 📝 Add network retry logic
6. 📝 Add session refresh interceptor
7. 📝 Write unit tests
8. 📝 Write integration tests

## Additional Resources

- **API Documentation**: See [contracts/auth-api.yaml](./contracts/auth-api.yaml)
- **Data Model**: See [data-model.md](./data-model.md)
- **Feature Spec**: See [spec.md](./spec.md)
- **Research Decisions**: See [research.md](./research.md)

---

**Quick Start Status**: ✅ Ready  
**Can proceed with implementation**: Yes

