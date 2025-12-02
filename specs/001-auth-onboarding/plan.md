# Implementation Plan: Authentication & Onboarding

**Branch**: `001-auth-onboarding` | **Date**: 2025-01-27 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-auth-onboarding/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

This feature implements the complete authentication and onboarding experience for GameOn, including user registration, login authentication with token-based security, and a welcome mission onboarding flow. The implementation builds upon existing backend infrastructure (Express API with PostgreSQL) and frontend components (Next.js web app), while adding the missing Welcome Mission feature and enhancing the existing authentication flows to meet all specification requirements.

**Primary Components**:
- Enhanced user registration with validation (FR-001 through FR-006, FR-017)
- Login authentication with session management (FR-007 through FR-010b)
- Welcome Mission onboarding modal (FR-011 through FR-016)
- Network error handling and retry logic (FR-020 through FR-020b)

## Technical Context

**Language/Version**: TypeScript 5.3.3, Node.js 18+  
**Primary Dependencies**: 
- Backend: Express 4.18.2, PostgreSQL (pg 8.11.3), bcrypt 5.1.1, jsonwebtoken 9.0.2, crypto (Node.js built-in)
- Frontend: Next.js 14.0.4, React 18.2.0, Axios 1.6.2, Tailwind CSS 3.4.0
- Mobile: React Native (Expo ~50.0.0), expo-secure-store ~12.8.0  
**Storage**: PostgreSQL database with users and refresh_tokens tables  
**Testing**: Jest/Vitest (to be configured), React Testing Library for frontend  
**Target Platform**: 
- Backend: Node.js server (Linux/Windows/macOS)
- Frontend: Web browsers (modern browsers supporting ES2020+)
- Mobile: iOS and Android via Expo  
**Project Type**: Web application with mobile support (frontend + backend structure)  
**Performance Goals**: 
- Registration: <2 seconds for 95% of requests (SC-001)
- Login: <2 seconds for 99% of successful attempts (SC-010)
- Support 1000 concurrent registrations (SC-007)
- Support 5000 concurrent logins (SC-008)  
**Constraints**: 
- Username validation: 3-20 characters, alphanumeric + underscore/hyphen only
- Password minimum: 8 characters
- Access token expiry: 15 minutes
- Refresh token expiry: 30 days
- Network retry: up to 2 automatic retries  
**Scale/Scope**: 
- Multiple user registrations and logins per day
- Welcome mission tracking for new users
- Session management across web and mobile platforms

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Note**: Constitution file (`.specify/memory/constitution.md`) appears to be a template and has not been customized for this project. Proceeding with standard best practices:

✅ **Code Quality**: TypeScript for type safety, ESLint for code quality  
✅ **Testing**: Test coverage required for authentication flows (unit tests for validation, integration tests for API endpoints)  
✅ **Security**: Password hashing (bcrypt), JWT tokens, secure token storage  
✅ **Documentation**: API contracts, data models, and setup guides required  
✅ **Error Handling**: Graceful error handling with user-friendly messages and retry mechanisms  

**No violations detected** - Implementation follows standard web application patterns and security best practices.

## Project Structure

### Documentation (this feature)

```text
specs/001-auth-onboarding/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── models/
│   │   └── User.ts              # User entity model
│   ├── services/
│   │   ├── authService.ts       # Authentication business logic
│   │   └── validationService.ts # Input validation logic
│   ├── routes/
│   │   └── auth.ts              # Auth API routes (existing, to be enhanced)
│   ├── middleware/
│   │   ├── auth.ts              # JWT authentication middleware (existing)
│   │   └── errorHandler.ts      # Error handling middleware
│   ├── db/
│   │   ├── connection.ts        # Database connection (existing)
│   │   └── migrations/          # Database migrations
│   └── server.ts                # Express server setup (existing)

frontend/
├── src/
│   ├── app/
│   │   ├── auth/
│   │   │   ├── register/
│   │   │   │   └── page.tsx     # Registration page (existing, to be enhanced)
│   │   │   └── login/
│   │   │       └── page.tsx     # Login page (existing, to be enhanced)
│   │   ├── onboarding/
│   │   │   └── page.tsx         # Onboarding page (existing placeholder)
│   │   ├── components/
│   │   │   ├── WelcomeMission.tsx  # Welcome Mission modal component (NEW)
│   │   │   ├── AuthForm.tsx        # Reusable auth form component
│   │   │   └── RetryButton.tsx     # Network retry component
│   │   ├── services/
│   │   │   ├── authService.ts      # Frontend auth service
│   │   │   └── apiClient.ts        # API client with retry logic
│   │   └── hooks/
│   │       ├── useAuth.ts          # Auth context hook
│   │       └── useWelcomeMission.ts # Welcome mission state hook
│   └── lib/
│       └── validation.ts           # Client-side validation utilities

mobile/
├── src/
│   ├── services/
│   │   └── authService.ts         # Mobile auth service (existing)
│   ├── contexts/
│   │   └── AuthContext.tsx        # Auth context (existing)
│   └── components/
│       └── WelcomeMission.tsx     # Mobile Welcome Mission component (NEW)

tests/
├── backend/
│   ├── unit/
│   │   ├── services/
│   │   └── validation/
│   └── integration/
│       └── auth.test.ts
└── frontend/
    ├── unit/
    │   └── components/
    └── e2e/
        └── auth.spec.ts
```

**Structure Decision**: Web application structure with frontend/backend separation. Backend uses Express with TypeScript, frontend uses Next.js App Router. Mobile app (Expo) shares authentication logic but has platform-specific UI components. Existing code structure is preserved and enhanced.

## Complexity Tracking

> **No violations to justify** - Standard web application architecture with clear separation of concerns.

## Phase 0: Research & Design Decisions ✅

*See [research.md](./research.md) for detailed research findings.*

**Status**: Complete

**Key Research Areas Resolved**:
1. ✅ **Username Validation Patterns** - Decided: 3-20 chars, alphanumeric + underscore/hyphen
2. ✅ **Network Retry Strategies** - Decided: Auto-retry 2 times with exponential backoff, then manual retry
3. ✅ **Welcome Mission UX Patterns** - Decided: Completion celebration, then hidden but retrievable
4. ✅ **Session Refresh Patterns** - Decided: Auto-refresh in background using refresh tokens
5. ✅ **Form Validation Approaches** - Decided: Client-side for UX, server-side for security

## Phase 1: Design Artifacts ✅

*See [data-model.md](./data-model.md), [contracts/](./contracts/), and [quickstart.md](./quickstart.md) for detailed designs.*

**Status**: Complete

### Data Model

**Entities Defined**:
- **User**: email, username, password_hash, gender, verification_status, xp, level, created_at, updated_at
- **RefreshToken**: user_id, token, expires_at, device_info, is_revoked, created_at
- **WelcomeMissionProgress**: user_id, step_avatar_completed, step_game_completed, step_verify_completed, is_dismissed, is_completed, completed_at

**Relationships**:
- User 1:N RefreshToken (CASCADE delete)
- User 1:1 WelcomeMissionProgress (CASCADE delete)

**Database Migrations**: SQL schema provided in data-model.md

### API Contracts

**OpenAPI Specification**: [contracts/auth-api.yaml](./contracts/auth-api.yaml)

**Endpoints Defined**:
- `POST /api/auth/register` - User registration with validation
- `POST /api/auth/login` - User authentication
- `POST /api/auth/refresh` - Token refresh
- `POST /api/auth/logout` - Session termination
- `GET /api/auth/verify` - Token verification
- `GET /api/auth/welcome-mission` - Get welcome mission progress
- `PUT /api/auth/welcome-mission` - Update welcome mission progress

**Request/Response Schemas**: Complete OpenAPI 3.0.3 specification

### Quick Start Guide

**Setup Guide**: [quickstart.md](./quickstart.md)

**Includes**:
- Database setup instructions
- Backend configuration
- Frontend configuration
- Mobile app configuration
- Manual testing procedures
- Common issues and solutions

## Next Steps

1. Complete Phase 0 research document
2. Generate data model specification
3. Create API contracts (OpenAPI schema)
4. Write quickstart guide
5. Run `/speckit.tasks` to break down into implementation tasks
