import express, { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import pool from '../db/connection'

const router = express.Router()

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const REFRESH_TOKEN_EXPIRY_DAYS = 30 // Refresh tokens last 30 days
const ACCESS_TOKEN_EXPIRY = '15m' // Access tokens last 15 minutes (short-lived for security)

// Helper function to generate refresh token
const generateRefreshToken = (): string => {
  return crypto.randomBytes(64).toString('hex')
}

// Helper function to store refresh token
const storeRefreshToken = async (
  userId: string,
  refreshToken: string,
  deviceInfo?: string
): Promise<void> => {
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS)

  await pool.query(
    `INSERT INTO refresh_tokens (user_id, token, expires_at, device_info)
     VALUES ($1, $2, $3, $4)`,
    [userId, refreshToken, expiresAt, deviceInfo || null]
  )
}

// Register endpoint
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, username, password, gender } = req.body

    // Validation
    if (!email || !username || !password || !gender) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters',
      })
    }

    // Check if email already exists
    const emailCheck = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email.toLowerCase()]
    )

    if (emailCheck.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered',
        field: 'email',
      })
    }

    // Check if username already exists
    const usernameCheck = await pool.query(
      'SELECT id FROM users WHERE username = $1',
      [username]
    )

    if (usernameCheck.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Username already taken',
        field: 'username',
      })
    }

    // Hash password
    const saltRounds = 10
    const passwordHash = await bcrypt.hash(password, saltRounds)

    // Insert user - Use gen_random_uuid() for the ID
    const result = await pool.query(
      `INSERT INTO users (id, email, username, password_hash, gender, verification_status)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, 'unverified')
       RETURNING id, email, username, gender, verification_status, xp, level`,
      [email.toLowerCase(), username, passwordHash, gender]
    )

    const user = result.rows[0]

    // Generate access token (short-lived)
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, username: user.username },
      JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    )

    // Generate and store refresh token
    const refreshToken = generateRefreshToken()
    const deviceInfo = req.headers['user-agent'] || 'Unknown'
    await storeRefreshToken(user.id, refreshToken, deviceInfo)

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        gender: user.gender,
        verificationStatus: user.verification_status,
        xp: user.xp,
        level: user.level,
      },
    })
  } catch (error: any) {
    console.error('Registration error:', error)
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    })
  }
})

// Login endpoint
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      })
    }

    // Find user by email
    const result = await pool.query(
      'SELECT id, email, username, password_hash, verification_status, xp, level FROM users WHERE email = $1',
      [email.toLowerCase()]
    )

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    const user = result.rows[0]

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash)

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    // Generate access token (short-lived)
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, username: user.username },
      JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    )

    // Generate and store refresh token
    const refreshToken = generateRefreshToken()
    const deviceInfo = req.headers['user-agent'] || 'Unknown'
    await storeRefreshToken(user.id, refreshToken, deviceInfo)

    res.json({
      success: true,
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        verificationStatus: user.verification_status,
        xp: user.xp,
        level: user.level,
      },
    })
  } catch (error: any) {
    console.error('Login error:', error)
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    })
  }
})

// Refresh token endpoint
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required',
      })
    }

    // Check if refresh token exists and is valid
    const tokenResult = await pool.query(
      `SELECT rt.user_id, rt.expires_at, rt.is_revoked, u.email, u.username
       FROM refresh_tokens rt
       JOIN users u ON rt.user_id = u.id
       WHERE rt.token = $1`,
      [refreshToken]
    )

    if (tokenResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token',
      })
    }

    const tokenData = tokenResult.rows[0]

    // Check if token is revoked
    if (tokenData.is_revoked) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token has been revoked',
      })
    }

    // Check if token is expired
    if (new Date(tokenData.expires_at) < new Date()) {
      // Mark token as revoked
      await pool.query(
        'UPDATE refresh_tokens SET is_revoked = TRUE WHERE token = $1',
        [refreshToken]
      )

      return res.status(401).json({
        success: false,
        message: 'Refresh token has expired',
      })
    }

    // Generate new access token
    const accessToken = jwt.sign(
      {
        userId: tokenData.user_id,
        email: tokenData.email,
        username: tokenData.username,
      },
      JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    )

    res.json({
      success: true,
      accessToken,
    })
  } catch (error: any) {
    console.error('Token refresh error:', error)
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    })
  }
})

// Logout endpoint (revoke refresh token)
router.post('/logout', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body

    if (refreshToken) {
      // Revoke the refresh token
      await pool.query(
        'UPDATE refresh_tokens SET is_revoked = TRUE WHERE token = $1',
        [refreshToken]
      )
    }

    res.json({
      success: true,
      message: 'Logged out successfully',
    })
  } catch (error: any) {
    console.error('Logout error:', error)
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    })
  }
})

// Verify token endpoint (for checking token validity)
router.get('/verify', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token is required',
      })
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as {
        userId: string
        email: string
        username: string
      }

      // Get user info
      const userResult = await pool.query(
        'SELECT id, email, username, verification_status, xp, level FROM users WHERE id = $1',
        [decoded.userId]
      )


      if (userResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        })
      }

      res.json({
        success: true,
        valid: true,
        user: {
          id: userResult.rows[0].id,
          email: userResult.rows[0].email,
          username: userResult.rows[0].username,
          verificationStatus: userResult.rows[0].verification_status,
          xp: userResult.rows[0].xp,
          level: userResult.rows[0].level,
        },
      })
    } catch (jwtError) {
      return res.status(401).json({
        success: false,
        valid: false,
        message: 'Invalid or expired token',
      })
    }
  } catch (error: any) {
    console.error('Token verification error:', error)
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    })
  }
})

export default router

