'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { signOut } from '@/app/auth/actions'

export default function HomePage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-white">
            Welcome to <span className="text-primary-500">GameOn</span>
          </h1>
          <button
            onClick={() => signOut()}
            className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-800 rounded-lg hover:bg-gray-700 border border-gray-700 hover:text-white transition-colors"
          >
            Sign Out
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/profile"
            className="bg-gray-800 p-6 rounded-lg hover:bg-gray-700 transition-colors group"
          >
            <div className="flex justify-between items-start mb-2">
               <h2 className="text-xl font-semibold text-white">Profile</h2>
               <span className="text-xs bg-primary-600 text-white px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">Edit</span>
            </div>
            <p className="text-gray-400">Manage your bio, avatar, and game IDs</p>
          </Link>
          
          <Link
            href="/matchmaking/find"
            className="bg-gray-800 p-6 rounded-lg hover:bg-gray-700 transition-colors border-l-4 border-primary-500"
          >
            <h2 className="text-xl font-semibold text-white mb-2">Find Match</h2>
            <p className="text-gray-400">Browse active lobbies and find a squad.</p>
          </Link>

          <Link
            href="/matchmaking/host"
            className="bg-gray-800 p-6 rounded-lg hover:bg-gray-700 transition-colors border-l-4 border-green-500"
          >
            <h2 className="text-xl font-semibold text-white mb-2">Host Match</h2>
            <p className="text-gray-400">Create a lobby and schedule games.</p>
          </Link>
        </div>
      </div>
    </div>
  )
}

