# Implementation Plan: Authentication & Onboarding

**Branch**: `001-auth-onboarding` | **Date**: 2025-12-02 | **Spec**: specs/001-auth-onboarding/spec.md
**Input**: Feature specification from `specs/001-auth-onboarding/spec.md`

## Summary

Implementation of user registration, login, and welcome mission onboarding using Next.js for the frontend and Supabase (Auth + Postgres) for the backend. The system utilizes Supabase Auth for identity management and session handling (HttpOnly cookies for web, Bearer tokens for mobile). A Postgres Trigger automatically creates public user profiles upon registration. Row Level Security (RLS) policies enforce data access control.

## Technical Context

**Language/Version**: TypeScript 5.3 (Frontend & Backend logic), SQL (Postgres 15+)
**Primary Dependencies**: Next.js 14, Supabase JS Client, Tailwind CSS
**Storage**: Supabase Postgres (Managed)
**Testing**: Jest/React Testing Library (Frontend), manual verification for triggers/RLS initially
**Target Platform**: Web (Modern Browsers), Mobile (React Native - future compatibility)
**Project Type**: Web Application (Frontend + Backend/DB Service)
**Performance Goals**: Registration < 2s, Login < 2s
**Constraints**: Strict RLS policies, Type safety across Full Stack
**Scale/Scope**: Supports initial user base, scalable via Supabase infrastructure

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Library-First**: N/A (Feature implementation, not a shared library, though auth helpers are modular).
- [x] **CLI Interface**: N/A (Web UI feature).
- [x] **Test-First**: Testing strategy involves verifying RLS and UI flows.
- [x] **Integration Testing**: Critical for Supabase <-> Next.js interaction.
- [x] **Simplicity**: Using Supabase handles complex Auth logic, keeping custom code simple.

## Project Structure

### Documentation (this feature)

```text
specs/001-auth-onboarding/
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
│   │   ├── auth/             # Auth pages (login, register)
│   │   ├── onboarding/       # Welcome Mission
│   │   └── layout.tsx        # Auth state provider wrapper
│   ├── components/
│   │   ├── auth/             # Auth forms, route guards
│   │   └── onboarding/       # Mission modal
│   ├── lib/
│   │   └── supabase/         # Supabase client (Browser + Server)
│   └── types/                # Database generated types
│
supabase/                     # (Root or separate repo depending on setup, assumed logical)
├── migrations/               # SQL for Tables, Triggers, RLS
└── seed.sql                  # Initial data
```

**Structure Decision**: Standard Next.js App Router structure with a dedicated `lib/supabase` for client instantiation. Database logic resides in SQL migrations.