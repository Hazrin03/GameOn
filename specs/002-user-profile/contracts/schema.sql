-- Supabase Schema Updates for User Profile

-- 1. Update Users Table
alter table public.users 
add column if not exists bio text check (char_length(bio) <= 500),
add column if not exists location text,
add column if not exists genres text[] default '{}';

-- 2. Create Game Identities Table
create table if not exists public.game_identities (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  platform text not null,
  handle text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  constraint unique_user_platform unique (user_id, platform)
);

-- 3. RLS for Game Identities
alter table public.game_identities enable row level security;

create policy "Game identities are viewable by everyone."
  on public.game_identities for select
  using ( true );

create policy "Users can insert own game identities."
  on public.game_identities for insert
  with check ( auth.uid() = user_id );

create policy "Users can update own game identities."
  on public.game_identities for update
  using ( auth.uid() = user_id );

create policy "Users can delete own game identities."
  on public.game_identities for delete
  using ( auth.uid() = user_id );

-- 4. Storage Bucket Setup (Script cannot create bucket directly usually, but policy below assumes it exists)
-- Note: You must create a public bucket named 'avatars' in the Supabase Dashboard first.

-- Storage Policies (Run this in SQL Editor)
-- Allow public read
create policy "Avatar images are publicly accessible."
  on storage.objects for select
  using ( bucket_id = 'avatars' );

-- Allow authenticated uploads to own folder
create policy "Users can upload own avatar."
  on storage.objects for insert
  with check (
    bucket_id = 'avatars' 
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Allow updates
create policy "Users can update own avatar."
  on storage.objects for update
  using (
    bucket_id = 'avatars' 
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Allow delete
create policy "Users can delete own avatar."
  on storage.objects for delete
  using (
    bucket_id = 'avatars' 
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
