'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'

export default function LoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [shake, setShake] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    if (!formData.email || !formData.password) {
      setErrors({ form: 'Please fill in all fields' })
      return
    }

    setIsSubmitting(true)

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/auth/login`,
        {
          email: formData.email,
          password: formData.password,
        }
      )

      if (response.data.success) {
        // Store JWT token
        if (formData.rememberMe) {
          localStorage.setItem('token', response.data.token)
        } else {
          sessionStorage.setItem('token', response.data.token)
        }
        
        // Immediate redirect to home
        router.push('/home')
      }
    } catch (error: any) {
      setIsSubmitting(false)
      
      if (error.response?.status === 401) {
        // Wrong password - shake animation
        setShake(true)
        setTimeout(() => setShake(false), 500)
        setErrors({ password: 'Invalid email or password' })
      } else {
        setErrors({ form: error.response?.data?.message || 'Login failed. Please try again.' })
      }
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    // Clear errors when user starts typing
    if (errors[name] || errors.form) {
      setErrors({})
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-gray-900 to-gray-800 animate-fade-in">
      <div className="w-full max-w-md">
        <div className={`bg-gray-800 rounded-lg shadow-xl p-8 ${shake ? 'animate-shake' : ''}`}>
          <h1 className="text-3xl font-bold text-white mb-2 text-center">
            Welcome <span className="text-primary-500">Back</span>
          </h1>
          <p className="text-gray-400 text-center mb-8">Sign in to continue</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="your.email@example.com"
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter your password"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-400">{errors.password}</p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="w-4 h-4 text-primary-600 bg-gray-700 border-gray-600 rounded focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-300">Remember me</span>
              </label>
              <Link
                href="/auth/forgot-password"
                className="text-sm text-primary-500 hover:text-primary-400"
              >
                Forgot Password?
              </Link>
            </div>

            {errors.form && (
              <div className="bg-red-900/50 border border-red-500 rounded-lg p-3">
                <p className="text-sm text-red-400">{errors.form}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-400">
            Don't have an account?{' '}
            <Link href="/auth/register" className="text-primary-500 hover:text-primary-400">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

