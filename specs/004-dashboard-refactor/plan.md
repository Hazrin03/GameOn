# Implementation Plan: Dashboard & Navigation Refactor

**Branch**: `004-dashboard-refactor` | **Date**: 2025-12-03 | **Spec**: specs/004-dashboard-refactor/spec.md
**Input**: Feature specification from `specs/004-dashboard-refactor/spec.md`

## Summary

Refactor the application shell to introduce a persistent Sidebar Navigation. Redesign the Home Dashboard to show "Upcoming" and "Past" matches. Enhance the Find Match page with "Recommended Lobbies" and quick filters, preserving the detailed wizard for the "More Filter" action.

## Technical Context

**Language/Version**: TypeScript 5.3 (Frontend & Backend logic), SQL (Postgres 15+)
**Primary Dependencies**: Next.js 14, Supabase JS Client, Tailwind CSS, Lucide React
**Storage**: Supabase Postgres (Managed)
**Testing**: Jest/React Testing Library (Frontend)
**Target Platform**: Web (Modern Browsers)
**Project Type**: Web Application (Frontend + Backend/DB Service)
**Performance Goals**: Dashboard load < 500ms
**Constraints**: Minimal layout shift (CLS) when loading recommended lobbies
**Scale/Scope**: UI Refactor + Logic Integration

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Library-First**: N/A.
- [x] **CLI Interface**: N/A.
- [x] **Test-First**: UI flows.
- [x] **Integration Testing**: Navigation and Data Fetching.
- [x] **Simplicity**: Reusing existing components (`LobbyCard`, `Avatar`) where possible.

## Project Structure

### Documentation (this feature)

```text
specs/004-dashboard-refactor/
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
│   │   │   ├── layout.tsx        # UPDATED: Dashboard Shell with Sidebar
│   │   │   ├── home/
│   │   │   │   └── page.tsx      # UPDATED: New Dashboard content
│   │   │   ├── matchmaking/
│   │   │   │   ├── find/
│   │   │   │   │   └── page.tsx  # UPDATED: Recommended + Quick Filters
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx       # NEW
│   │   │   └── MobileNav.tsx     # NEW (optional for responsive)
│   │   ├── dashboard/
│   │   │   ├── MatchList.tsx     # NEW: Upcoming/Past list
│   │   │   └── StatCard.tsx      # NEW
│   │   ├── matchmaking/
│   │   │   ├── QuickFilterBar.tsx # NEW
```

**Structure Decision**: Replace the current centered-container layout in `(protected)/layout.tsx` with a Flex/Grid layout containing the Sidebar.