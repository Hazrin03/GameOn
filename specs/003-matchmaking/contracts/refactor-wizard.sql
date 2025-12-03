-- 003-matchmaking-refactor.sql

-- 1. Add scheduled_for column to lobbies
alter table public.lobbies 
add column if not exists scheduled_for timestamp with time zone;

-- 2. Update requirements structure (JSONB handles this naturally, no schema change needed)
-- We will just start storing richer data like { "device": "PC", "playstyle": "Hot Drop" }
