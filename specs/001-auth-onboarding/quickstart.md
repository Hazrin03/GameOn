# Quickstart: Auth & Onboarding

## Prerequisites

1.  **Supabase Project**: Create a new project at [supabase.com](https://supabase.com).
2.  **Environment Variables**:
    *   Copy `.env.example` to `.env.local` in `frontend/`.
    *   Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## Database Setup

1.  Go to the SQL Editor in your Supabase Dashboard.
2.  Copy the content from `specs/001-auth-onboarding/contracts/schema.sql`.
3.  Run the SQL query to create the table, policies, and trigger.

## Running Locally

1.  **Install Dependencies**:
    ```bash
    cd frontend
    npm install @supabase/ssr @supabase/supabase-js
    ```

2.  **Start Development Server**:
    ```bash
    npm run dev
    ```

3.  **Verify**:
    *   Navigate to `http://localhost:3000/auth/register`.
    *   Create a new user.
    *   Check Supabase Dashboard -> Table Editor -> `public.users` to confirm the profile was created.