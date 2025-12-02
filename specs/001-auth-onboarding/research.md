# Research: Auth & Onboarding

## Decision 1: Supabase Auth with Next.js App Router

**Decision**: Use `@supabase/ssr` package for Next.js App Router integration.
**Rationale**: The modern App Router requires handling cookies differently for Server Components vs Client Components. `@supabase/ssr` provides the `createServerClient` and `createBrowserClient` factories specifically for this.
**Alternatives Considered**:
- `supabase-js` (raw): Does not handle cookie setting/getting automatically for SSR.
- `@supabase/auth-helpers-nextjs` (legacy): Deprecated in favor of `@supabase/ssr`.

## Decision 2: User Profile Creation Strategy

**Decision**: Postgres Trigger on `auth.users`.
**Rationale**: Guarantees strict 1:1 mapping between an Auth User and a Public Profile without relying on fragile client-side orchestration or API middleware. Zero latency for the user.
**Code Pattern**:
```sql
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, email, username)
  values (new.id, new.email, new.raw_user_meta_data ->> 'username');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

## Decision 3: Row Level Security (RLS)

**Decision**: Enable RLS on `public.users`.
**Rationale**: Client connects directly to DB. We must restrict users to only editing their own profile.
**Policy**:
- SELECT: Public (allow viewing other profiles).
- UPDATE: `auth.uid() = id`.
- INSERT: Restricted (handled by Trigger only).

## Decision 4: Username Validation

**Decision**: Validation in Frontend (UX) + Postgres Constraint (Data Integrity).
**Rationale**: Frontend provides immediate feedback. Database constraint prevents race conditions or bypasses.
**Constraint**: `CONSTRAINT username_format CHECK (username ~* '^[a-zA-Z0-9_-]{3,20}$')`

## Decision 5: Welcome Mission State

**Decision**: Store completion status in `public.users` (or separate table if complex).
**Rationale**: Simple boolean flags or a JSONB column `onboarding_status` in `users` table is sufficient for the 3-step mission.
**Schema**: `onboarding_steps jsonb default '{"avatar": false, "game": false, "verified": false}'`