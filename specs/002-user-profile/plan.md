# Implementation Plan: User Profile Creation & Management

**Branch**: `002-user-profile` | **Date**: 2025-12-02 | **Spec**: specs/002-user-profile/spec.md
**Input**: Feature specification from `specs/002-user-profile/spec.md`

## Summary

Implement user profile management allowing users to set a bio, upload an avatar, select gaming genres, and link external game IDs. The system extends the existing Supabase `public.users` table and adds a new `game_identities` table. Avatar storage uses Supabase Storage.

## Technical Context

**Language/Version**: TypeScript 5.3 (Frontend & Backend logic), SQL (Postgres 15+)
**Primary Dependencies**: Next.js 14, Supabase JS Client, Tailwind CSS, `react-image-crop` (potential for cropping)
**Storage**: Supabase Postgres (Managed), Supabase Storage (Avatars)
**Testing**: Jest/React Testing Library (Frontend), manual verification for storage/RLS
**Target Platform**: Web (Modern Browsers)
**Project Type**: Web Application (Frontend + Backend/DB Service)
**Performance Goals**: Profile load < 500ms, Update < 2s
**Constraints**: Strict RLS policies, Image size < 2MB
**Scale/Scope**: MVP features (No verification for game IDs yet)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Library-First**: N/A (Feature implementation).
- [x] **CLI Interface**: N/A (Web UI).
- [x] **Test-First**: Testing UI flows and RLS policies.
- [x] **Integration Testing**: Verifying Supabase Storage and Database interactions.
- [x] **Simplicity**: Extending existing `users` table instead of complex 1:1 relations where possible.

## Project Structure

### Documentation (this feature)

```text
specs/002-user-profile/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── contracts/           # Phase 1 output
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── app/
│   │   ├── (protected)/
│   │   │   ├── profile/      # Profile View/Edit Page
│   │   │   │   └── page.tsx
│   │   │   └── settings/     # Settings (if separate)
│   ├── components/
│   │   ├── profile/
│   │   │   ├── ProfileForm.tsx
│   │   │   ├── AvatarUpload.tsx
│   │   │   └── GameIdentityList.tsx
│   └── lib/
│       └── supabase/         # Existing client
│
supabase/
├── migrations/               # SQL for Schema Updates (002_profiles.sql)
└── seed.sql                  # Test data
```

**Structure Decision**: dedicated `profile` components and a new page under `(protected)` layout.