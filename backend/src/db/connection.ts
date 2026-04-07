import { Pool } from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'postgres',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  ssl: process.env.DB_HOST && process.env.DB_HOST !== 'localhost' ? { rejectUnauthorized: false } : false,
  options: '-c search_path=public' // Standard option
})

export const initDatabase = async () => {
  try {
    // Test connection
    await pool.query('SELECT NOW()')
    console.log('✅ Database connected successfully')

    // Create tables if they don't exist
    await createTables()
    console.log('✅ Database tables initialized')
  } catch (error) {
    console.error('Database connection error:', error)
    throw error
  }
}

const createTables = async () => {
  // Ensure pgcrypto for gen_random_uuid()
  await pool.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto"')

  // Users table - Using UUID to match Supabase Auth
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email VARCHAR(255) UNIQUE NOT NULL,
      username VARCHAR(50) UNIQUE NOT NULL,
      password_hash VARCHAR(255),
      avatar_url TEXT,
      bio TEXT,
      gender VARCHAR(20),
      verification_status VARCHAR(20) DEFAULT 'unverified',
      reputation_score DECIMAL(3,2) DEFAULT 0.00,
      xp INTEGER DEFAULT 0,
      level INTEGER DEFAULT 1,
      onboarding_status JSONB DEFAULT '{"completed": false, "dismissed": false, "steps": {"upload_avatar": false, "add_game": false, "verify_email": false}}'::jsonb,
      preferences JSONB DEFAULT '{}'::jsonB,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `)

  await pool.query(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`)
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)`)

  // Migration: Ensure onboarding_status exists
  await pool.query(`
    DO $$ 
    BEGIN 
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='onboarding_status') THEN
        ALTER TABLE users ADD COLUMN onboarding_status JSONB DEFAULT '{"completed": false, "dismissed": false, "steps": {"upload_avatar": false, "add_game": false, "verify_email": false}}'::jsonb;
      END IF;
    END $$;
  `)

  // Refresh tokens table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id SERIAL PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token VARCHAR(255) UNIQUE NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      device_info VARCHAR(255),
      is_revoked BOOLEAN DEFAULT FALSE
    )
  `)

  // Lobbies Table (from 003-matchmaking)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS lobbies (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      host_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      game_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      requirements JSONB DEFAULT '{}'::jsonB,
      status TEXT DEFAULT 'open',
      max_players INTEGER DEFAULT 5,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Lobby Members Table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS lobby_members (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      lobby_id UUID NOT NULL REFERENCES lobbies(id) ON DELETE CASCADE,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      role TEXT DEFAULT 'member',
      CONSTRAINT unique_lobby_member UNIQUE (lobby_id, user_id)
    )
  `)

  // Friendships table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS friendships (
      user_id_1 UUID REFERENCES users(id) ON DELETE CASCADE,
      user_id_2 UUID REFERENCES users(id) ON DELETE CASCADE,
      status VARCHAR(20) DEFAULT 'pending',
      action_user_id UUID REFERENCES users(id),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id_1, user_id_2)
    )
  `)

  // Game Identities
  await pool.query(`
    CREATE TABLE IF NOT EXISTS game_identities (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      provider VARCHAR(50) NOT NULL,
      provider_account_id VARCHAR(255) NOT NULL,
      profile_data JSONB DEFAULT '{}'::jsonB,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, provider)
    )
  `)

  // Achievements
  await pool.query(`
    CREATE TABLE IF NOT EXISTS achievements (
        id VARCHAR(50) PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        icon_url TEXT,
        xp_reward INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `)

  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_achievements (
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        achievement_id VARCHAR(50) REFERENCES achievements(id) ON DELETE CASCADE,
        unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, achievement_id)
    )
  `)

  // Lobby Messages (Realtime)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS lobby_messages (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        lobby_id UUID REFERENCES lobbies(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Enable Realtime (Supabase specific)
  try {
    // First ensure the publication exists (Supabase creates it by default, but just in case)
    await pool.query(`DO $$ 
      BEGIN 
        IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
          CREATE PUBLICATION supabase_realtime;
        END IF;
      END $$;`)

    // Add tables to publication
    await pool.query(`ALTER PUBLICATION supabase_realtime ADD TABLE lobby_messages;`)
    await pool.query(`ALTER PUBLICATION supabase_realtime ADD TABLE lobbies;`)
    await pool.query(`ALTER PUBLICATION supabase_realtime ADD TABLE lobby_members;`)
    console.log('✅ Realtime publication updated')
  } catch (e) {
    console.log('ℹ️ Realtime publication setup skipped or already exists:', (e as Error).message)
  }

  // Match Ratings Table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS match_ratings (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      lobby_id UUID REFERENCES lobbies(id) ON DELETE CASCADE,
      rater_id UUID REFERENCES users(id) ON DELETE CASCADE,
      rated_id UUID REFERENCES users(id) ON DELETE CASCADE,
      stars INTEGER CHECK (stars >= 1 AND stars <= 5),
      comment TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT unique_match_rating UNIQUE (lobby_id, rater_id, rated_id)
    )
  `)

  console.log('✅ All tables ensured')
}

export default pool


