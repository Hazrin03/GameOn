'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function OnboardingPage() {
  const router = useRouter()

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    if (!token) {
      router.push('/auth/login')
    }
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-gray-900 to-gray-800">
      <div className="text-center space-y-8">
        <h1 className="text-4xl font-bold text-white uppercase font-gaming tracking-widest">
          Welcome to <span className="text-primary-500">GameOn</span>!
        </h1>
        <p className="text-gray-300 text-lg">
          Complete your profile to start finding matches
        </p>
        <p className="text-gray-400">
          (Welcome Mission feature coming soon - F01-E02-S01)
        </p>
      </div>
    </div>
  )
}

