---

description: "Tasks for implementing Authentication & Onboarding (001-auth-onboarding)"
---

# Tasks: Authentication & Onboarding

**Input**: Design documents from `/specs/001-auth-onboarding/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`

**Tests**: Include essential tests for backend auth flows and basic UI flows.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- All descriptions include exact file paths.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm environment, dependencies, and base project structure before feature work.

- [ ] T001 Ensure backend environment configuration exists in `backend/.env` per `quickstart.md`
- [ ] T002 Ensure frontend environment configuration exists in `frontend/.env.local` per `quickstart.md`
- [ ] T003 [P] Verify PostgreSQL database `gameon` is created and accessible from `backend/src/db/connection.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented.**

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T004 Apply or extend database schema for `welcome_mission_progress` in `backend/src/db/connection.ts` using SQL from `specs/001-auth-onboarding/data-model.md`
- [ ] T005 [P] Ensure `refresh_tokens` table and indexes exist in `backend/src/db/connection.ts` and align with data-model
- [ ] T006 [P] Add or verify JWT auth middleware in `backend/src/middleware/auth.ts` exposes `userId`, `userEmail`, `username` on `Request`
- [ ] T007 Create `backend/src/models/User.ts` to encapsulate typed user entity shape used across routes and services
- [ ] T008 [P] Create `backend/src/services/validationService.ts` implementing email, username, and password validation as defined in `data-model.md`
- [ ] T009 Configure base auth tests directory `tests/backend/integration/auth.test.ts` with test runner setup (Jest or Vitest)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel.

---

## Phase 3: User Story 1 - New User Registration (Priority: P1) 🎯 MVP

**Goal**: Allow new visitors to register GameOn accounts with validated email, username, password, and gender, then receive authentication tokens and be redirected into onboarding.

**Independent Test**: A brand‑new user can register via UI and via API; duplicates and invalid input are rejected with clear inline errors.

### Tests for User Story 1

- [ ] T010 [P] [US1] Add integration tests for `POST /api/auth/register` happy path and validation failures in `tests/backend/integration/auth.test.ts`
- [ ] T011 [P] [US1] Add basic frontend e2e test for registration flow in `tests/frontend/e2e/auth.spec.ts`

### Implementation for User Story 1 (Backend)

- [ ] T012 [P] [US1] Wire `validationService` into registration flow in `backend/src/routes/auth.ts` enforcing username, email, and password rules
- [ ] T013 [US1] Ensure registration route in `backend/src/routes/auth.ts` lowercases email and handles unique email conflict with proper 409 response
- [ ] T014 [US1] Ensure registration route in `backend/src/routes/auth.ts` handles unique username conflict with proper 409 response
- [ ] T015 [P] [US1] Ensure bcrypt password hashing and secure token generation behavior in `backend/src/routes/auth.ts` match spec (FR-005, FR-006)
- [ ] T016 [US1] Initialize `welcome_mission_progress` record on successful registration in `backend/src/routes/auth.ts`

### Implementation for User Story 1 (Frontend Web)

- [ ] T017 [P] [US1] Refine registration form validation and error messaging in `frontend/app/auth/register/page.tsx` to match username/email/password rules
- [ ] T018 [P] [US1] Implement inline duplicate email and username error handling in `frontend/app/auth/register/page.tsx` based on backend 409 responses
- [ ] T019 [US1] Implement network timeout handling and \"Retry\" button behavior for registration in `frontend/app/auth/register/page.tsx`
- [ ] T020 [P] [US1] Extract reusable auth form UI elements (inputs, error components) into `frontend/app/components/AuthForm.tsx`

### Implementation for User Story 1 (Mobile)

- [ ] T021 [P] [US1] Add registration API call and error handling to `mobile/src/services/authService.ts` matching `POST /api/auth/register` contract

**Checkpoint**: User Story 1 registration flow works end‑to‑end via API, web UI, and mobile, independently testable.

---

## Phase 4: User Story 2 - Returning User Login (Priority: P1)

**Goal**: Enable returning users to log in securely with email and password, maintain sessions with \"Remember Me\", and support token refresh for active sessions.

**Independent Test**: A previously registered user can log in from web and mobile, remain logged in across restarts when \"Remember Me\" is selected, and be cleanly logged out.

### Tests for User Story 2

- [ ] T022 [P] [US2] Extend integration tests in `tests/backend/integration/auth.test.ts` to cover `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, and `GET /api/auth/verify`
- [ ] T023 [P] [US2] Add frontend e2e tests for login flow, invalid credentials, and \"Remember Me\" in `tests/frontend/e2e/auth.spec.ts`

### Implementation for User Story 2 (Backend)

- [ ] T024 [P] [US2] Verify and refine login logic in `backend/src/routes/auth.ts` to compare bcrypt hashes and return tokens per OpenAPI contract
- [ ] T025 [US2] Implement refresh token rotation and validation for `POST /api/auth/refresh` in `backend/src/routes/auth.ts` using `refresh_tokens` table
- [ ] T026 [US2] Implement logout behavior in `backend/src/routes/auth.ts` to revoke refresh tokens and return success response
- [ ] T027 [P] [US2] Ensure `GET /api/auth/verify` handler in `backend/src/routes/auth.ts` validates JWT and returns user snapshot as defined in `auth-api.yaml`

### Implementation for User Story 2 (Frontend Web)

- [ ] T028 [P] [US2] Refine login form in `frontend/app/auth/login/page.tsx` to support \"Remember Me\" and map errors from backend 401 responses
- [ ] T029 [US2] Implement Axios API client with token attachment and automatic refresh logic in `frontend/app/services/apiClient.ts`
- [ ] T030 [P] [US2] Implement auth context or hook in `frontend/app/hooks/useAuth.ts` to manage tokens and current user state on web

### Implementation for User Story 2 (Mobile)

- [ ] T031 [P] [US2] Ensure `mobile/src/services/authService.ts` correctly handles login, refresh, logout, and token storage using SecureStore
- [ ] T032 [US2] Integrate session refresh behavior in `mobile/src/contexts/AuthContext.tsx` using backend `/auth/refresh` endpoint

**Checkpoint**: User Story 2 login and session management functional across API, web, and mobile, independently testable.

---

## Phase 5: User Story 3 - Welcome Mission Onboarding (Priority: P2)

**Goal**: Provide a welcome mission modal that guides newly registered users through three onboarding steps (Upload Avatar, Add Game, Verify) with progress tracking and completion celebration.

**Independent Test**: A new user who has registered can see the welcome mission modal, complete steps, see progress updates, and revisit the mission even after completion.

### Tests for User Story 3

- [ ] T033 [P] [US3] Add backend integration tests for `GET /api/auth/welcome-mission` and `PUT /api/auth/welcome-mission` in `tests/backend/integration/auth.test.ts`
- [ ] T034 [P] [US3] Add frontend e2e test for welcome mission modal behavior (initial display, step completion, dismissal, retrieval) in `tests/frontend/e2e/auth.spec.ts`

### Implementation for User Story 3 (Backend)

- [ ] T035 [P] [US3] Implement `GET /api/auth/welcome-mission` handler in `backend/src/routes/auth.ts` to return progress from `welcome_mission_progress`
- [ ] T036 [US3] Implement `PUT /api/auth/welcome-mission` handler in `backend/src/routes/auth.ts` to update step completion, dismissal, and completion state
- [ ] T037 [US3] Ensure welcome mission progress record is created for each new user in `backend/src/routes/auth.ts` or `backend/src/services/authService.ts`

### Implementation for User Story 3 (Frontend Web)

- [ ] T038 [P] [US3] Implement `frontend/app/components/WelcomeMission.tsx` modal UI matching UX (3 steps, progress bar, completion state)
- [ ] T039 [US3] Implement `frontend/app/hooks/useWelcomeMission.ts` to fetch and update progress via `/api/auth/welcome-mission`
- [ ] T040 [P] [US3] Trigger welcome mission modal after first successful registration/login in `frontend/app/onboarding/page.tsx` or home route

### Implementation for User Story 3 (Mobile)

- [ ] T041 [P] [US3] Implement `mobile/src/components/WelcomeMission.tsx` for mobile UX mirroring web behavior
- [ ] T042 [US3] Integrate welcome mission fetching and updates in mobile screens using `mobile/src/services/authService.ts`

**Checkpoint**: Welcome Mission onboarding works end‑to‑end and is independently testable once registration and login exist.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final quality.

- [ ] T043 [P] Add API documentation link and brief usage notes for auth endpoints in `backend/README.md`
- [ ] T044 Add inline comments and error logging improvements in `backend/src/routes/auth.ts` and `backend/src/middleware/auth.ts`
- [ ] T045 [P] Add frontend documentation for auth and welcome mission flows in `frontend/README.md` or a new `frontend/docs/auth.md`
- [ ] T046 Run end‑to‑end manual QA following scenarios in `specs/001-auth-onboarding/quickstart.md` and document findings
- [ ] T047 [P] Refactor duplicated validation logic into shared utilities in `frontend/app/lib/validation.ts` and `backend/src/services/validationService.ts`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phases 3, 4, 5)**: All depend on Foundational phase completion  
  - User Story 1 (US1) is MVP and should be implemented first  
  - User Story 2 (US2) can start after foundational tasks and once basic registration is working  
  - User Story 3 (US3) can start after US1 backend pieces are available, but UI work can proceed in parallel
- **Polish (Phase 6)**: Depends on completion of all desired user stories

### User Story Dependencies

- **User Story 1 (P1)**: Depends on Setup + Foundational only; no dependencies on other stories.
- **User Story 2 (P1)**: Depends on Setup + Foundational and assumes users exist from US1.
- **User Story 3 (P2)**: Depends on Setup + Foundational and on creation of welcome mission progress in US1.

### Within Each User Story

- Tests should be written and run alongside implementation for that story (integration tests for API, basic e2e for UI).
- Backend route logic before frontend consumption.
- Shared services and hooks before UI components that consume them.

### Parallel Opportunities

- All `[P]` tasks can run in parallel when their dependencies are satisfied.
- After Phase 2, US1, US2, and US3 tasks marked `[P]` in distinct files can be implemented concurrently by different contributors.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T003)  
2. Complete Phase 2: Foundational (T004–T009)  
3. Complete Phase 3: User Story 1 (T010–T021)  
4. Validate registration via backend tests and web/mobile flows.  
5. Optionally deploy MVP containing registration only.

### Incremental Delivery

1. After MVP, implement Phase 4 (US2) to enable login and sessions.  
2. Implement Phase 5 (US3) to add welcome mission onboarding.  
3. Finish with Phase 6 polish tasks.

### Parallel Team Strategy

- Developer A: Focus on backend auth + welcome mission endpoints (Phases 2–5 backend tasks).  
- Developer B: Focus on frontend web auth & welcome mission UI (Phases 3–5 frontend tasks).  
- Developer C: Focus on mobile auth integration and onboarding (Phases 3–5 mobile tasks).  

Each story remains independently testable, and cross‑story dependencies are minimized to shared infrastructure only.


