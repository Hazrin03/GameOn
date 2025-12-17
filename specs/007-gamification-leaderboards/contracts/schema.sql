-- Feature 007: Gamification & Leaderboards

-- Table: achievements
CREATE TABLE IF NOT EXISTS achievements (
    id VARCHAR(50) PRIMARY KEY, -- Code like 'GAMES_10'
    name TEXT NOT NULL,
    description TEXT,
    icon_url TEXT,
    xp_reward INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table: user_achievements
CREATE TABLE IF NOT EXISTS user_achievements (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    achievement_id VARCHAR(50) REFERENCES achievements(id) ON DELETE CASCADE,
    unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, achievement_id)
);

-- Index for Leaderboards
-- We likely already have an index on id, but we need one for XP ranking
CREATE INDEX IF NOT EXISTS idx_users_xp ON users (xp DESC);

-- Seed Data (Idempotent)
INSERT INTO achievements (id, name, description, icon_url, xp_reward)
VALUES 
    ('FIRST_WIN', 'First Victory', 'Win your first match.', '/icons/badges/first-win.svg', 100),
    ('GAMES_10', 'Dedicated', 'Play 10 matches.', '/icons/badges/games-10.svg', 200),
    ('RATING_5', 'Superstar', 'Receive a 5-star rating.', '/icons/badges/rating-5.svg', 150)
ON CONFLICT (id) DO NOTHING;
