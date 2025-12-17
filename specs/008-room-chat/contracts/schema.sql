-- Feature 008: Room Chat

-- Table: lobby_messages
CREATE TABLE IF NOT EXISTS lobby_messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    lobby_id UUID REFERENCES lobbies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL, -- NULL for system messages
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for fast retrieval of chat history
CREATE INDEX IF NOT EXISTS idx_lobby_messages_lobby_id ON lobby_messages (lobby_id, created_at ASC);

-- RLS Policies (Assuming RLS is enabled, but for this project we might be handling it via app logic or standard policies)
-- Enable RLS
ALTER TABLE lobby_messages ENABLE ROW LEVEL SECURITY;

-- Policy: Members of the lobby can view messages
CREATE POLICY "Lobby members can view messages" ON lobby_messages
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM lobby_members
            WHERE lobby_members.lobby_id = lobby_messages.lobby_id
            AND lobby_members.user_id = auth.uid()
        )
    );

-- Policy: Members can insert messages
CREATE POLICY "Lobby members can insert messages" ON lobby_messages
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM lobby_members
            WHERE lobby_members.lobby_id = lobby_messages.lobby_id
            AND lobby_members.user_id = auth.uid()
        )
    );
