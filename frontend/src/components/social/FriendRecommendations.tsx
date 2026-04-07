'use client'

import { FriendProfile } from '@/types/social'
import { getFriendRecommendations, sendFriendRequest } from '@/app/(protected)/friends/actions'
import { useState, useEffect } from 'react'
import { Avatar } from '@/components/ui/Avatar'
import { UserPlus, RefreshCw, Loader2 } from 'lucide-react'
import Link from 'next/link'

export function FriendRecommendations({ variant = 'card' }: { variant?: 'card' | 'inline' }) {
  const [recommendations, setRecommendations] = useState<FriendProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState<string | null>(null)

  const fetchRecommendations = async () => {
    setLoading(true)
    try {
      const data = await getFriendRecommendations()
      setRecommendations(data)
    } catch (error) {
      console.error('Failed to load recommendations', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRecommendations()
  }, [])

  const handleAddFriend = async (userId: string) => {
    setAdding(userId)
    await sendFriendRequest(userId)
    setAdding(null)
    // Remove from list after adding
    setRecommendations(prev => prev.filter(u => u.id !== userId))
  }

  const content = (
    <div className="space-y-4">
      {loading && recommendations.length === 0 ? (
        <div className="flex justify-center py-4 text-gray-500">
          <Loader2 className="animate-spin" />
        </div>
      ) : recommendations.length > 0 ? (
        recommendations.map(user => {
          const u = user as any // Cast for game_identities
          return (
            <div key={user.id} className="bg-gray-800/50 border border-gray-700 hover:border-gray-600 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all hover:bg-gray-800">
              <Link href={`/profile/${user.id}`} className="flex items-center gap-6 group flex-1">
                <Avatar src={user.avatar_url} alt={user.username} size={56} className="group-hover:opacity-80 transition-opacity ring-2 ring-transparent group-hover:ring-primary-500/30 shrink-0" />
                <div className="space-y-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <p className="font-bold text-xl text-white truncate group-hover:text-primary-400 transition-colors">
                      {user.username}
                    </p>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-primary-500/10 text-primary-400 px-1.5 py-0.5 rounded border border-primary-500/20">
                      Lvl {user.level || 1}
                    </span>
                  </div>
                  
                  {/* Games List */}
                  <div className="flex flex-wrap gap-2">
                    {u.game_identities && u.game_identities.length > 0 ? (
                      u.game_identities.map((g: any, i: number) => (
                        <span key={i} className="text-xs font-medium text-gray-300 bg-gray-700/40 px-2 py-1 rounded border border-gray-600/50">
                          {g.platform}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-500 italic">No linked games</span>
                    )}
                  </div>
                </div>
              </Link>
              
              <button
                onClick={() => handleAddFriend(user.id)}
                disabled={adding === user.id}
                className="self-end md:self-center shrink-0 p-3 text-primary-400 hover:bg-primary-500/10 rounded-xl transition-all border border-transparent hover:border-primary-500/30"
                title="Add Friend"
              >
                {adding === user.id ? <Loader2 size={24} className="animate-spin" /> : <UserPlus size={24} />}
              </button>
            </div>
          )
        })
      ) : (
        <p className="text-sm text-gray-500 text-center py-4">No recommendations available.</p>
      )}
    </div>
  )

  if (variant === 'inline') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-400">Players you might know based on your gaming profile.</p>
          <button 
            onClick={fetchRecommendations} 
            disabled={loading}
            className="text-gray-400 hover:text-white transition-colors"
            title="Refresh"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
        {content}
      </div>
    )
  }

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-white">Suggested Friends</h3>
        <button 
          onClick={fetchRecommendations} 
          disabled={loading}
          className="text-gray-400 hover:text-white transition-colors"
          title="Refresh"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>
      {content}
    </div>
  )
}
