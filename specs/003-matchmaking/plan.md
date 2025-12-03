# Implementation Plan: Matchmaking System

**Branch**: `003-matchmaking` | **Date**: 2025-12-03 | **Spec**: specs/003-matchmaking/spec.md
**Input**: Feature specification from `specs/003-matchmaking/spec.md`

## Summary

Implement a discovery-based matchmaking system where users can create and join game lobbies. The system filters lobbies based on game profiles (Rank, Role, Mode) created in F02. It utilizes Supabase Realtime for lobby status updates.

## Technical Context

**Language/Version**: TypeScript 5.3 (Frontend & Backend logic), SQL (Postgres 15+)
**Primary Dependencies**: Next.js 14, Supabase JS Client (Realtime), Tailwind CSS
**Storage**: Supabase Postgres (Managed)
**Testing**: Jest/React Testing Library (Frontend), manual verification for realtime
**Target Platform**: Web (Modern Browsers)
**Project Type**: Web Application (Frontend + Backend/DB Service)
**Performance Goals**: Join Latency < 200ms, Search < 1s
**Constraints**: Strict RLS policies, Single active lobby per user
**Scale/Scope**: MVP features (Discovery & Host Mechanics only)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Library-First**: N/A.
- [x] **CLI Interface**: N/A.
- [x] **Test-First**: UI flows and Lobby logic testing.
- [x] **Integration Testing**: Critical for Realtime Lobby updates.
- [x] **Simplicity**: Using Supabase Realtime avoids custom WebSocket server complexity.

## Project Structure

### Documentation (this feature)

```text
specs/003-matchmaking/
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
│   │   │   ├── lobbies/      # Lobby List / Create
│   │   │   │   └── page.tsx
│   │   │   ├── lobby/        # Active Lobby View
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx
│   ├── components/
│   │   ├── matchmaking/
│   │   │   ├── LobbyList.tsx
│   │   │   ├── CreateLobbyForm.tsx
│   │   │   ├── LobbyCard.tsx
│   │   │   └── LobbyChat.tsx (Future F04, but scaffolding here)
│   └── lib/
│       └── hooks/            # Realtime hooks
│
supabase/
├── migrations/               # SQL for Lobbies table & Realtime
```

**Structure Decision**: New route `/lobbies` for discovery and `/lobby/[id]` for the room itself.