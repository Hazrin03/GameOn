-- Add XP and Level columns to users if they don't exist
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS xp int DEFAULT 0,
ADD COLUMN IF NOT EXISTS level int DEFAULT 1;

-- Create friendships table
-- We use a check constraint or unique index to prevent duplicate pairs. 
-- For simplicity, we'll enforce user_id_1 < user_id_2 for uniqueness if we wanted to store one row per pair.
-- However, for bidirectional query simplicity in this MVP, we might just store requests.
-- Let's stick to: row exists = relationship exists. status determines type.
CREATE TABLE IF NOT EXISTS public.friendships (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id_1 uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    user_id_2 uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    status text NOT NULL CHECK (status IN ('pending', 'accepted', 'blocked')),
    action_user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL, -- Who initiated the current status
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    -- Prevent duplicate rows for the same pair in same direction
    -- Ideally we want unique(least(u1, u2), greatest(u1, u2)) but let's just handle application side or two rows
    -- For this MVP: We will assume user_id_1 is requester, user_id_2 is receiver for 'pending'. 
    -- 'accepted' means they are friends. 
    UNIQUE(user_id_1, user_id_2)
);

-- RLS
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;

-- Users can view their own friendships
CREATE POLICY "Users can view their own friendships" ON public.friendships
    FOR SELECT USING (auth.uid() = user_id_1 OR auth.uid() = user_id_2);

-- Users can insert (request)
CREATE POLICY "Users can insert friendships" ON public.friendships
    FOR INSERT WITH CHECK (auth.uid() = user_id_1); -- initiating user must be user_1

-- Users can update (accept/block) if they are involved
CREATE POLICY "Users can update their friendships" ON public.friendships
    FOR UPDATE USING (auth.uid() = user_id_1 OR auth.uid() = user_id_2);

-- Function to calculate level from XP (Optional, can be done in app)
-- Level = floor(sqrt(xp / 100)) + 1
-- Example: 0 xp = lvl 1, 100 xp = lvl 2, 400 xp = lvl 3
