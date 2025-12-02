import { Pool } from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'gameon',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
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
  // Users table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      username VARCHAR(50) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      gender VARCHAR(20),
      verification_status VARCHAR(20) DEFAULT 'unverified',
      reputation_score DECIMAL(3,2) DEFAULT 0.00,
      xp INTEGER DEFAULT 0,
      level INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Create index on email and username for faster lookups
  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)
  `)
  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)
  `)

  // Refresh tokens table for token-based authentication
  await pool.query(`
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token VARCHAR(255) UNIQUE NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      device_info VARCHAR(255),
      is_revoked BOOLEAN DEFAULT FALSE
    )
  `)

  // Create index on refresh token for faster lookups
  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON refresh_tokens(token)
  `)
  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id)
  `)
}

export default pool

