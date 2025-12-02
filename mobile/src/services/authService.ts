import * as SecureStore from 'expo-secure-store'
import axios from 'axios'
import Constants from 'expo-constants'

const API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:3001'

// Token storage keys
const ACCESS_TOKEN_KEY = 'gameon_access_token'
const REFRESH_TOKEN_KEY = 'gameon_refresh_token'
const USER_KEY = 'gameon_user'

export interface User {
  id: number
  email: string
  username: string
  gender?: string
  verificationStatus: string
  xp: number
  level: number
}

export interface AuthResponse {
  success: boolean
  accessToken?: string
  refreshToken?: string
  user?: User
  message?: string
}

class AuthService {
  private apiClient = axios.create({
    baseURL: API_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  constructor() {
    // Add request interceptor to attach access token
    this.apiClient.interceptors.request.use(
      async (config) => {
        const token = await this.getAccessToken()
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => {
        return Promise.reject(error)
      }
    )

    // Add response interceptor to handle token refresh
    this.apiClient.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config

        // If error is 401 and we haven't tried to refresh yet
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true

          try {
            const newAccessToken = await this.refreshAccessToken()
            if (newAccessToken) {
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
              return this.apiClient(originalRequest)
            }
          } catch (refreshError) {
            // Refresh failed, logout user
            await this.logout()
            return Promise.reject(refreshError)
          }
        }

        return Promise.reject(error)
      }
    )
  }

  /**
   * Register a new user
   */
  async register(
    email: string,
    username: string,
    password: string,
    gender: string
  ): Promise<AuthResponse> {
    try {
      const response = await this.apiClient.post('/api/auth/register', {
        email,
        username,
        password,
        gender,
      })

      if (response.data.success && response.data.accessToken) {
        await this.storeTokens(
          response.data.accessToken,
          response.data.refreshToken
        )
        await this.storeUser(response.data.user)
      }

      return response.data
    } catch (error: any) {
      throw this.handleError(error)
    }
  }

  /**
   * Login with email and password
   */
  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await this.apiClient.post('/api/auth/login', {
        email,
        password,
      })

      if (response.data.success && response.data.accessToken) {
        await this.storeTokens(
          response.data.accessToken,
          response.data.refreshToken
        )
        await this.storeUser(response.data.user)
      }

      return response.data
    } catch (error: any) {
      throw this.handleError(error)
    }
  }

  /**
   * Logout and clear all stored tokens
   */
  async logout(): Promise<void> {
    try {
      const refreshToken = await this.getRefreshToken()
      if (refreshToken) {
        // Try to revoke refresh token on server
        try {
          await this.apiClient.post('/api/auth/logout', { refreshToken })
        } catch (error) {
          // Ignore errors during logout
        }
      }
    } catch (error) {
      // Ignore errors
    } finally {
      // Always clear local storage
      await Promise.all([
        SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
        SecureStore.deleteItemAsync(USER_KEY),
      ])
    }
  }

  /**
   * Refresh the access token using refresh token
   */
  async refreshAccessToken(): Promise<string | null> {
    try {
      const refreshToken = await this.getRefreshToken()
      if (!refreshToken) {
        return null
      }

      const response = await this.apiClient.post('/api/auth/refresh', {
        refreshToken,
      })

      if (response.data.success && response.data.accessToken) {
        await SecureStore.setItemAsync(
          ACCESS_TOKEN_KEY,
          response.data.accessToken
        )
        return response.data.accessToken
      }

      return null
    } catch (error) {
      // Refresh failed, clear tokens
      await this.logout()
      return null
    }
  }

  /**
   * Verify if current access token is valid
   */
  async verifyToken(): Promise<User | null> {
    try {
      const accessToken = await this.getAccessToken()
      if (!accessToken) {
        return null
      }

      const response = await this.apiClient.get('/api/auth/verify', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })

      if (response.data.success && response.data.user) {
        await this.storeUser(response.data.user)
        return response.data.user
      }

      return null
    } catch (error) {
      // Token invalid, try to refresh
      const newToken = await this.refreshAccessToken()
      if (newToken) {
        return this.verifyToken()
      }
      return null
    }
  }

  /**
   * Get current user from storage
   */
  async getCurrentUser(): Promise<User | null> {
    try {
      const userJson = await SecureStore.getItemAsync(USER_KEY)
      if (userJson) {
        return JSON.parse(userJson)
      }
      return null
    } catch (error) {
      return null
    }
  }

  /**
   * Check if user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    const accessToken = await this.getAccessToken()
    const refreshToken = await this.getRefreshToken()
    return !!(accessToken || refreshToken)
  }

  /**
   * Get access token from secure storage
   */
  async getAccessToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY)
    } catch (error) {
      return null
    }
  }

  /**
   * Get refresh token from secure storage
   */
  async getRefreshToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY)
    } catch (error) {
      return null
    }
  }

  /**
   * Store tokens in secure storage
   */
  private async storeTokens(
    accessToken: string,
    refreshToken: string
  ): Promise<void> {
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
    ])
  }

  /**
   * Store user data in secure storage
   */
  private async storeUser(user: User): Promise<void> {
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user))
  }

  /**
   * Get API client instance (with automatic token handling)
   */
  getApiClient() {
    return this.apiClient
  }

  /**
   * Handle API errors
   */
  private handleError(error: any): Error {
    if (error.response) {
      // Server responded with error
      const message =
        error.response.data?.message || 'An error occurred. Please try again.'
      return new Error(message)
    } else if (error.request) {
      // Request made but no response
      return new Error('Network error. Please check your connection.')
    } else {
      // Something else happened
      return new Error(error.message || 'An unexpected error occurred.')
    }
  }
}

// Export singleton instance
export const authService = new AuthService()
export default authService

