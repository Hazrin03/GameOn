-- Add reputation columns to users if they don't exist
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS reputation_score float DEFAULT 5.0,
ADD COLUMN IF NOT EXISTS games_played int DEFAULT 0;

-- Create match_ratings table
CREATE TABLE IF NOT EXISTS public.match_ratings (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    lobby_id uuid REFERENCES public.lobbies(id) ON DELETE CASCADE NOT NULL,
    rater_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    rated_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    stars int NOT NULL CHECK (stars >= 1 AND stars <= 5),
    tags text[] DEFAULT '{}',
    created_at timestamptz DEFAULT now(),
    UNIQUE(lobby_id, rater_id, rated_id)
);

-- Create user_reports table
CREATE TABLE IF NOT EXISTS public.user_reports (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    lobby_id uuid REFERENCES public.lobbies(id) ON DELETE SET NULL,
    reporter_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    reported_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    reason text NOT NULL,
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'dismissed')),
    created_at timestamptz DEFAULT now()
);

-- RLS Policies
ALTER TABLE public.match_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_reports ENABLE ROW LEVEL SECURITY;

-- Users can insert ratings for lobbies they were in (simplified for MVP: just allow auth users to insert)
-- Ideally: check if rater_id == auth.uid() AND rater was in lobby_members
CREATE POLICY "Users can insert own ratings" ON public.match_ratings
    FOR INSERT WITH CHECK (auth.uid() = rater_id);

CREATE POLICY "Users can view ratings they received or gave" ON public.match_ratings
    FOR SELECT USING (auth.uid() = rater_id OR auth.uid() = rated_id);

-- Users can insert reports
CREATE POLICY "Users can insert reports" ON public.user_reports
    FOR INSERT WITH CHECK (auth.uid() = reporter_id);

-- Only admins can view reports (but for MVP we might allow reporter to see own)
CREATE POLICY "Users can view own reports" ON public.user_reports
    FOR SELECT USING (auth.uid() = reporter_id);
