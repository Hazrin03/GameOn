-- Enable Realtime for lobby_messages
-- Run this in your Supabase SQL Editor

begin;
  -- Ensure the publication exists (it usually does by default)
  -- If not, create it: CREATE PUBLICATION supabase_realtime;
  
  -- Add the table to the publication
  alter publication supabase_realtime add table lobby_messages;
commit;
