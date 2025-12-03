-- 002-refactor-game-profiles.sql

-- 1. Remove genres from users (replacing with detailed game profiles)
alter table public.users drop column if exists genres;

-- 2. Update game_identities to store rich metadata
alter table public.game_identities 
add column if not exists metadata jsonb default '{}'::jsonb;

-- Optional: You might want to rename 'platform' to 'game_slug' conceptually, 
-- but we will keep 'platform' column name to minimize migration friction. 
-- It will now store values like 'valorant', 'overwatch', 'mobile-legends', etc.
