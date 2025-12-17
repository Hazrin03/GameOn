# Data Model: Dashboard

## Database Schema (Supabase Postgres)

*No new tables required. Utilizing existing relations.*

### Queries

**1. Upcoming Matches**
```sql
select * from lobbies 
join lobby_members on lobbies.id = lobby_members.lobby_id
where lobby_members.user_id = auth.uid()
and lobbies.status in ('open', 'full')
order by lobbies.created_at desc;
```

**2. Past Matches**
```sql
select * from lobbies 
join lobby_members on lobbies.id = lobby_members.lobby_id
where lobby_members.user_id = auth.uid()
and lobbies.status in ('closed', 'in_game')
order by lobbies.updated_at desc
limit 5;
```

**3. Recommended Lobbies**
```sql
-- 1. Get user games
-- select platform from game_identities where user_id = auth.uid()

-- 2. Get lobbies
-- select * from lobbies where game_id in (USER_GAMES) and status = 'open'
```

## RLS Policies
*Existing policies cover all these queries.*