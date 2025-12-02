-- Supabase Schema Definitions for Auth & Onboarding

-- 1. Users Table
create table public.users (
  id uuid not null references auth.users on delete cascade,
  username text not null unique,
  full_name text,
  avatar_url text,
  onboarding_status jsonb default '{"steps": {"upload_avatar": false, "add_game": false, "verify_email": false}, "dismissed": false, "completed": false}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  constraint users_pkey primary key (id),
  constraint username_length check (char_length(username) >= 3 and char_length(username) <= 20),
  constraint username_format check (username ~* '^[a-zA-Z0-9_-]+$')
);

-- 2. Row Level Security
alter table public.users enable row level security;

create policy "Public profiles are viewable by everyone."
  on public.users for select
  using ( true );

create policy "Users can update own profile."
  on public.users for update
  using ( auth.uid() = id );

-- 3. Trigger for New Users
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, username)
  values (new.id, new.raw_user_meta_data ->> 'username');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
