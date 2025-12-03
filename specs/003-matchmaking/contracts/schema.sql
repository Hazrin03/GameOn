-- Supabase Schema for Matchmaking

-- 1. Lobbies Table
create table if not exists public.lobbies (
  id uuid default gen_random_uuid() primary key,
  host_id uuid not null references public.users(id) on delete cascade,
  game_id text not null,
  title text not null check (char_length(title) <= 100),
  description text check (char_length(description) <= 500),
  requirements jsonb default '{}'::jsonb,
  status text default 'open' check (status in ('open', 'full', 'in_game', 'closed')),
  max_players int default 5 check (max_players > 1 and max_players <= 20),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Lobby Members Table
create table if not exists public.lobby_members (
  id uuid default gen_random_uuid() primary key,
  lobby_id uuid not null references public.lobbies(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  role text default 'member' check (role in ('host', 'member')),
  
  constraint unique_lobby_member unique (lobby_id, user_id)
);

-- 3. RLS Policies
alter table public.lobbies enable row level security;
alter table public.lobby_members enable row level security;

-- Lobbies
create policy "Lobbies are viewable by everyone." on public.lobbies for select using (true);
create policy "Users can create lobbies." on public.lobbies for insert with check (auth.role() = 'authenticated');
create policy "Hosts can update their lobbies." on public.lobbies for update using (auth.uid() = host_id);
create policy "Hosts can delete their lobbies." on public.lobbies for delete using (auth.uid() = host_id);

-- Members
create policy "Members are viewable by everyone." on public.lobby_members for select using (true);
create policy "Users can join lobbies." on public.lobby_members for insert with check (auth.role() = 'authenticated');
create policy "Users can leave own lobby." on public.lobby_members for delete using (auth.uid() = user_id);
create policy "Hosts can kick members." on public.lobby_members for delete using (
  exists (select 1 from public.lobbies where id = lobby_members.lobby_id and host_id = auth.uid())
);

-- 4. Realtime Publication
alter publication supabase_realtime add table public.lobbies;
alter publication supabase_realtime add table public.lobby_members;
