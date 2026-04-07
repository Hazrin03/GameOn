'use client'

import { Avatar } from '@/components/ui/Avatar'
import { Friendship } from '@/types/social'
import { UserCheck, UserPlus, X, Shield, MessageSquare } from 'lucide-react'
import { acceptFriendRequest, declineFriendRequest, blockUser } from '@/app/(protected)/friends/actions'
import { useState } from 'react'
import Link from 'next/link'

interface FriendCardProps {
  friendship: Friendship
  variant?: 'friend' | 'request'
}

export function FriendCard({ friendship, variant = 'friend' }: FriendCardProps) {
  const [loading, setLoading] = useState(false)
  const profile = friendship.friend as any // Cast to access joined game_identities if type isn't updated yet

  const handleAction = async (action: () => Promise<any>) => {
    setLoading(true)
    await action()
    setLoading(false)
  }

  return (
    <div className="bg-gray-800/50 border border-gray-700 hover:border-gray-600 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all hover:bg-gray-800">
      <Link href={`/profile/${profile.id}`} className="flex items-center gap-6 group flex-1">
        <Avatar src={profile.avatar_url} alt={profile.username} size={56} className="group-hover:opacity-80 transition-opacity ring-2 ring-transparent group-hover:ring-primary-500/30 shrink-0" />
        <div className="space-y-2">
          <div className="flex items-center gap-3 flex-wrap">
            <h4 className="font-bold text-xl text-white group-hover:text-primary-400 transition-colors">
              {profile.username}
            </h4>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-primary-500/10 text-primary-400 px-1.5 py-0.5 rounded border border-primary-500/20">
              Lvl {profile.level || 1}
            </span>
            {variant === 'friend' && (
              <span className="flex items-center gap-1.5 text-xs text-green-500 font-medium bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                Online
              </span>
            )}
            {variant === 'request' && (
              <span className="text-xs text-gray-400 bg-gray-700/50 px-2 py-0.5 rounded-full border border-gray-600">
                {friendship.is_incoming ? 'Incoming Request' : 'Request Sent'}
              </span>
            )}
          </div>

          {/* Games List */}
          <div className="flex flex-wrap gap-2">
            {profile.game_identities && profile.game_identities.length > 0 ? (
              profile.game_identities.map((g: any, i: number) => (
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

      <div className="flex gap-2 self-end md:self-center shrink-0">
        {variant === 'friend' && (
          <button 
             onClick={() => handleAction(() => blockUser(profile.id))}
             disabled={loading}
             className="p-2.5 text-gray-400 hover:text-red-400 bg-gray-700/30 hover:bg-gray-700/50 rounded-lg transition-all border border-transparent hover:border-red-500/30" 
             title="Block User"
          >
            <Shield size={20} />
          </button>
        )}

        {variant === 'request' && friendship.is_incoming && (
          <>
            <button 
               onClick={() => handleAction(() => acceptFriendRequest(profile.id))}
               disabled={loading}
               className="p-2.5 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-all shadow-lg shadow-green-900/20"
               title="Accept"
            >
              <UserCheck size={20} />
            </button>
            <button 
               onClick={() => handleAction(() => declineFriendRequest(profile.id))}
               disabled={loading}
               className="p-2.5 bg-red-900/30 hover:bg-red-900/50 text-red-400 rounded-lg transition-all border border-red-500/20 hover:border-red-500/40"
               title="Decline"
            >
              <X size={20} />
            </button>
          </>
        )}
        
        {variant === 'request' && !friendship.is_incoming && (
           <button 
             onClick={() => handleAction(() => declineFriendRequest(profile.id))}
             disabled={loading}
             className="text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-white px-4 py-2 bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-all border border-gray-600/50 hover:border-gray-500"
           >
             Cancel
           </button>
        )}
      </div>
    </div>
  )
}
