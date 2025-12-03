# Tasks: User Profile Creation & Management

**Feature**: `002-user-profile`  
**Spec**: `specs/002-user-profile/spec.md`  
**Status**: Completed  

## Phase 1: Setup (Database & Storage)

*Goal: Extend database schema and configure storage.*

- [x] T001 Apply SQL schema (update users, create game_identities) from `specs/002-user-profile/contracts/schema.sql`
- [x] T002 Generate updated TypeScript types for Supabase (run type generator or manual update in `frontend/src/types/supabase.ts`)
- [x] T003 Create `avatars` public bucket in Supabase Storage (Manual Step required in Dashboard)
- [x] T004 Apply Storage RLS policies (from schema.sql) to `avatars` bucket
- [x] T005 Update `frontend/src/types/auth.ts` to include new profile fields (bio, genres, game_identities)

## Phase 2: Foundation (Types & Utilities)

*Goal: Shared utilities for profile management.*

- [x] T006 Create `frontend/src/lib/validations/profile.ts` with Zod schemas (Bio length, Image size, Game ID format)
- [x] T007 Create `frontend/src/components/ui/Avatar.tsx` reusable component (handles loading/fallback)
- [x] T008 Create `frontend/src/lib/utils/image-upload.ts` helper for resizing/checking image constraints

## Phase 3: User Story 1 - Profile Setup

*Goal: Allow users to edit bio, avatar, and genres.*

- [x] T009 [P] [US1] Create `ProfileForm` component UI in `frontend/src/components/profile/ProfileForm.tsx` (Bio, Location, Genres)
- [x] T010 [P] [US1] Create `AvatarUpload` component in `frontend/src/components/profile/AvatarUpload.tsx` (File input + Preview)
- [x] T011 [US1] Implement `updateProfile` server action in `frontend/src/app/profile/actions.ts` (Database update)
- [x] T012 [US1] Implement `uploadAvatar` server action in `frontend/src/app/profile/actions.ts` (Storage upload + DB update)
- [x] T013 [US1] Create Profile Page at `frontend/src/app/(protected)/profile/page.tsx` (Fetch data + Render Form)
- [x] T014 [US1] Integrate `ProfileForm` and `AvatarUpload` with server actions

## Phase 4: User Story 2 - Linking Game Accounts

*Goal: Manage external game identities.*

- [x] T015 [P] [US2] Create `GameIdentityList` component in `frontend/src/components/profile/GameIdentityList.tsx` (List + Add Form)
- [x] T016 [US2] Implement `addGameIdentity` server action in `frontend/src/app/profile/actions.ts`
- [x] T017 [US2] Implement `removeGameIdentity` server action in `frontend/src/app/profile/actions.ts`
- [x] T018 [US2] Integrate `GameIdentityList` into Profile Page
- [x] T019 [US2] Verify "Unique Platform per User" constraint (DB constraint check via UI error handling)

## Phase 5: User Story 3 - Viewing Public Profiles

*Goal: Publicly accessible profile view.*

- [x] T020 [P] [US3] Create Public Profile Page at `frontend/src/app/u/[username]/page.tsx` (Dynamic Route)
- [x] T021 [US3] Implement `getProfileByUsername` data fetching function (select public fields + game identities)
- [x] T022 [US3] Render Public Profile UI (Read-only view of Bio, Avatar, Genres, Game IDs)
- [x] T023 [US3] Ensure sensitive data (email, settings) is NOT fetched/displayed (Security Verification)

## Phase 6: Polish & Cross-Cutting

*Goal: UX refinements and integration.*

- [x] T024 [P] Add "Edit Profile" button on Dashboard pointing to `/profile`
- [x] T025 [P] Update Dashboard "Profile" link to point to `/profile`
- [x] T026 Implement loading states (optimistic updates) for Profile Form and Game Identity List
- [x] T027 Add toast notifications for success/error on profile updates

## Implementation Strategy

1.  **MVP Scope**: Phases 1-4 (Self-management). Phase 5 (Public View) is secondary but valuable.
2.  **Storage**: Requires manual bucket creation in Dashboard first.
3.  **Parallelization**: UI components (Forms, Lists) can be built while backend actions are defined.

## Dependencies

- **US1**: Depends on Phase 1 (DB Schema).
- **US2**: Depends on US1 (Page structure).
- **US3**: Depends on US1 & US2 (Data availability).