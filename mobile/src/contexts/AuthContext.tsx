import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { authService, User } from '../services/authService'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (
    email: string,
    username: string,
    password: string,
    gender: string
  ) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Initialize auth state on mount
  useEffect(() => {
    initializeAuth()
  }, [])

  const initializeAuth = async () => {
    try {
      setIsLoading(true)

      // Check if user is authenticated
      const authenticated = await authService.isAuthenticated()
      if (authenticated) {
        // Try to get user from storage
        let currentUser = await authService.getCurrentUser()

        // Verify token is still valid
        if (currentUser) {
          const verifiedUser = await authService.verifyToken()
          if (verifiedUser) {
            currentUser = verifiedUser
          }
        }

        setUser(currentUser)
        setIsAuthenticated(!!currentUser)
      } else {
        setUser(null)
        setIsAuthenticated(false)
      }
    } catch (error) {
      console.error('Auth initialization error:', error)
      setUser(null)
      setIsAuthenticated(false)
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
    try {
      const response = await authService.login(email, password)
      if (response.success && response.user) {
        setUser(response.user)
        setIsAuthenticated(true)
      } else {
        throw new Error(response.message || 'Login failed')
      }
    } catch (error: any) {
      throw error
    }
  }

  const register = async (
    email: string,
    username: string,
    password: string,
    gender: string
  ) => {
    try {
      const response = await authService.register(
        email,
        username,
        password,
        gender
      )
      if (response.success && response.user) {
        setUser(response.user)
        setIsAuthenticated(true)
      } else {
        throw new Error(response.message || 'Registration failed')
      }
    } catch (error: any) {
      throw error
    }
  }

  const logout = async () => {
    try {
      await authService.logout()
      setUser(null)
      setIsAuthenticated(false)
    } catch (error) {
      console.error('Logout error:', error)
      // Clear local state even if logout fails
      setUser(null)
      setIsAuthenticated(false)
    }
  }

  const refreshUser = async () => {
    try {
      const verifiedUser = await authService.verifyToken()
      if (verifiedUser) {
        setUser(verifiedUser)
        setIsAuthenticated(true)
      } else {
        // Token invalid, logout
        await logout()
      }
    } catch (error) {
      console.error('Refresh user error:', error)
      await logout()
    }
  }

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    refreshUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

