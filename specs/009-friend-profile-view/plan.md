# Implementation Plan: View Friend Profile

**Branch**: `009-friend-profile-view` | **Date**: 2025-12-17 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/009-friend-profile-view/spec.md`

## Summary

Implement a public profile page accessible via `/profile/[userId]` that allows users to view another player's stats, game accounts, and achievements. The page will dynamically adjust its actions (Add Friend, Remove Friend, Block) based on the relationship between the viewer and the profile owner.

## Technical Context

**Language/Version**: TypeScript 5.3  
**Primary Dependencies**: Next.js 14 (App Router), Supabase Client  
**Storage**: PostgreSQL (Supabase) - Read-only access to `users`, `game_identities`, `user_achievements`, `friendships`.  
**Testing**: Manual verification (Prototype phase).  
**Target Platform**: Web (Responsive).  
**Project Type**: Web application (`frontend/`).  

## Constitution Check

*GATE: Passed.*
- **Library-First**: Components will be extracted for reuse.
- **Simplicity**: Reusing existing tables and UI patterns.

## Project Structure

### Documentation (this feature)

```text
specs/009-friend-profile-view/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── tasks.md
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── app/
│   │   └── (protected)/
│   │       └── profile/
│   │           ├── [userId]/
│   │           │   └── page.tsx        # NEW: Public Profile Page
│   │           └── page.tsx            # REF: Existing Self Profile
│   ├── components/
│   │   ├── profile/
│   │   │   ├── ProfileHeader.tsx       # NEW: Reusable Read-only Header
│   │   │   ├── ProfileActions.tsx      # NEW: Add/Remove/Block Buttons
│   │   │   └── ...
│   │   └── social/
│   │       └── FriendCard.tsx          # MOD: Link to profile
│   └── lib/
│       └── utils/
│           └── social.ts               # OPT: Relationship helper
```

**Structure Decision**: Standard Next.js App Router structure.

## Complexity Tracking

None.