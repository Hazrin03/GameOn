# Tasks: Authentication & Onboarding

**Feature**: `001-auth-onboarding`  
**Spec**: `specs/001-auth-onboarding/spec.md`  
**Status**: Completed  

## Phase 1: Setup (Dependencies & Configuration)

*Goal: Initialize Next.js project and install Supabase dependencies.*

- [x] T001 Initialize Next.js project structure (if not exists) and clean up default boilerplate in `frontend/`
- [x] T002 Install `@supabase/ssr` and `@supabase/supabase-js` in `frontend/package.json`
- [x] T003 Create `.env.local` in `frontend/` with Supabase URL and Anon Key placeholders
- [x] T004 Create `frontend/src/lib/supabase/client.ts` for Browser Client (createBrowserClient)
- [x] T005 Create `frontend/src/lib/supabase/server.ts` for Server Client (createServerClient)
- [x] T006 Create `frontend/src/lib/supabase/middleware.ts` for Auth Middleware (updateSession)
- [x] T007 Register middleware in `frontend/src/middleware.ts` to handle auth session refreshing

## Phase 2: Foundation (Database & Types)

*Goal: Apply database schema, triggers, and RLS policies.*

- [x] T008 Apply SQL schema (tables, triggers, policies) from `specs/001-auth-onboarding/contracts/schema.sql` to Supabase
- [x] T009 Generate TypeScript types for Supabase Database in `frontend/src/types/supabase.ts`
- [x] T010 Create `frontend/src/types/auth.ts` for custom auth interfaces (e.g., SignUpFormData, OnboardingStatus)

## Phase 3: User Story 1 - New User Registration

*Goal: Allow users to create accounts with validated inputs and auto-profile creation.*

- [x] T011 [P] [US1] Create `RegisterForm` component UI in `frontend/src/components/auth/RegisterForm.tsx` (email, username, password, gender)
- [x] T012 [P] [US1] Implement Zod validation schema for registration fields in `frontend/src/lib/validations/auth.ts` (username regex, password length)
- [x] T013 [US1] Implement `signUp` server action in `frontend/src/app/auth/actions.ts` using Supabase SSR
- [x] T014 [US1] Integrate `RegisterForm` with server action and handle validation errors
- [x] T015 [US1] Create Registration Page at `frontend/src/app/auth/register/page.tsx` rendering `RegisterForm`
- [x] T016 [US1] Implement error handling for duplicate email/username in `RegisterForm` (Supabase error codes)
- [x] T017 [US1] Verify `public.users` trigger creation upon successful signup (manual verification or test script)

## Phase 4: User Story 2 - Returning User Login

*Goal: Allow existing users to authenticate and access protected routes.*

- [x] T018 [P] [US2] Create `LoginForm` component UI in `frontend/src/components/auth/LoginForm.tsx` (email, password)
- [x] T019 [US2] Implement `signIn` server action in `frontend/src/app/auth/actions.ts`
- [x] T020 [US2] Implement `signOut` server action in `frontend/src/app/auth/actions.ts`
- [x] T021 [US2] Create Login Page at `frontend/src/app/auth/login/page.tsx` rendering `LoginForm`
- [x] T022 [US2] Implement "Forgot Password" link in `LoginForm` (pointing to Supabase reset flow - UI only for now)
- [x] T023 [US2] Create reusable `AuthGuard` or protected layout in `frontend/src/app/protected/layout.tsx` (or global middleware check)

## Phase 5: User Story 3 - Welcome Mission Onboarding

*Goal: Guide new users through the "Welcome Mission" modal and track progress.*

- [x] T024 [P] [US3] Create `WelcomeMissionModal` component in `frontend/src/components/onboarding/WelcomeMissionModal.tsx`
- [x] T025 [US3] Implement state logic to check `onboarding_status` from `public.users` in `WelcomeMissionModal`
- [x] T026 [US3] Create server action `updateOnboardingStep` in `frontend/src/app/onboarding/actions.ts` to update JSONB status
- [x] T027 [US3] Implement "Dismiss" functionality (updating `dismissed: true` in DB)
- [x] T028 [US3] Create "Retrieve Mission" button/widget in `frontend/src/components/dashboard/MissionWidget.tsx`
- [x] T029 [US3] Integrate `WelcomeMissionModal` into `frontend/src/app/layout.tsx` or Dashboard layout (conditionally rendered)
- [x] T030 [US3] Implement completion celebration state in `WelcomeMissionModal` when all steps true

## Phase 6: Polish & Cross-Cutting

*Goal: UX refinements, error handling, and performance checks.*

- [x] T031 [P] Add visual feedback (loading spinners, success toasts) for all Auth forms
- [x] T032 Implement strict route redirects (Guest -> Dashboard if logged in, User -> Login if unauthorized)
- [x] T033 Verify RLS policies by attempting to update another user's profile via browser console (Security Check)
- [x] T034 Optimize bundle size (lazy load Mission Modal)

## Implementation Strategy

1.  **MVP Scope**: Phases 1, 2, and 3 (Registration) are the critical path.
2.  **Testing**: Since explicit TDD wasn't requested, testing will be primarily manual verification of flows and RLS security checks.
3.  **Parallelization**: UI components (marked [P]) can be built alongside backend actions.

## Dependencies

- **US1 (Registration)**: Depends on Phase 1 & 2.
- **US2 (Login)**: Depends on US1 (need users to log in).
- **US3 (Onboarding)**: Depends on US1 (need user profile to store status).
