'use client'

import { Avatar } from '@/components/ui/Avatar'
import { Friendship } from '@/types/social'
import { UserCheck, UserPlus, X, Shield, MessageSquare } from 'lucide-react'
import { acceptFriendRequest, declineFriendRequest, blockUser } from '@/app/(protected)/friends/actions'
import { useState } from 'react'

interface FriendCardProps {
  friendship: Friendship
  variant?: 'friend' | 'request'
}

export function FriendCard({ friendship, variant = 'friend' }: FriendCardProps) {
  const [loading, setLoading] = useState(false)
  const profile = friendship.friend

  const handleAction = async (action: () => Promise<any>) => {
    setLoading(true)
    await action()
    setLoading(false)
  }

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Avatar src={profile.avatar_url} alt={profile.username} />
        <div>
          <h4 className="font-bold text-white flex items-center gap-2">
            {profile.username}
            <span className="text-xs bg-gray-700 px-1.5 py-0.5 rounded text-primary-300">Lvl {profile.level || 1}</span>
          </h4>
          {variant === 'friend' && (
            <p className="text-xs text-gray-500">Online</p> // Placeholder for presence
          )}
          {variant === 'request' && (
            <p className="text-xs text-gray-500">{friendship.is_incoming ? 'Incoming Request' : 'Request Sent'}</p>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        {variant === 'friend' && (
          <>
            <button className="p-2 text-gray-400 hover:text-white bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors">
              <MessageSquare size={18} />
            </button>
            <button 
               onClick={() => handleAction(() => blockUser(profile.id))}
               disabled={loading}
               className="p-2 text-gray-400 hover:text-red-400 bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors" 
               title="Block User"
            >
              <Shield size={18} />
            </button>
          </>
        )}

        {variant === 'request' && friendship.is_incoming && (
          <>
            <button 
               onClick={() => handleAction(() => acceptFriendRequest(friendship.id))}
               disabled={loading}
               className="p-2 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-colors"
               title="Accept"
            >
              <UserCheck size={18} />
            </button>
            <button 
               onClick={() => handleAction(() => declineFriendRequest(friendship.id))}
               disabled={loading}
               className="p-2 bg-red-900/50 hover:bg-red-900 text-red-400 rounded-lg transition-colors"
               title="Decline"
            >
              <X size={18} />
            </button>
          </>
        )}
        
        {variant === 'request' && !friendship.is_incoming && (
           <button 
             onClick={() => handleAction(() => declineFriendRequest(friendship.id))}
             disabled={loading}
             className="text-xs text-gray-500 hover:text-white px-3 py-1 bg-gray-700 rounded"
           >
             Cancel
           </button>
        )}
      </div>
    </div>
  )
}
