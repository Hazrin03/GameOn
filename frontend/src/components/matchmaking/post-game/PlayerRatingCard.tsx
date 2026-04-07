'use client'

import { StarRating } from '@/components/ui/StarRating'
import { Avatar } from '@/components/ui/Avatar'
import { Flag, ThumbsUp, Medal, Skull } from 'lucide-react'
import { useState } from 'react'

import { sendFriendRequest } from '@/app/(protected)/friends/actions'

interface PlayerRatingCardProps {
  member: {
    user_id: string
    user?: {
      username: string
      avatar_url: string | null
    }
  }
  rating: number
  tags: string[]
  onRate: (stars: number) => void
  onToggleTag: (tag: string) => void
  onReport: () => void
}

const TAGS = [
  { id: 'friendly', label: 'Friendly', icon: ThumbsUp },
  { id: 'mvp', label: 'MVP', icon: Medal },
  { id: 'toxic', label: 'Toxic', icon: Skull },
]

export function PlayerRatingCard({ 
  member, 
  rating, 
  tags, 
  onRate, 
  onToggleTag,
  onReport 
}: PlayerRatingCardProps) {
  const [friendReqSent, setFriendReqSent] = useState(false)

  const handleAddFriend = async () => {
    await sendFriendRequest(member.user_id)
    setFriendReqSent(true)
  }
  
  return (
    <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-center justify-between">
      {/* Player Info */}
      <div className="flex items-center gap-3 w-full md:w-auto">
        <Avatar src={member.user?.avatar_url ?? null} alt={member.user?.username || 'User'} />
        <div>
           <span className="font-bold text-white block">{member.user?.username}</span>
           {!friendReqSent ? (
             <button onClick={handleAddFriend} className="text-xs text-primary-400 hover:text-primary-300 hover:underline">
               + Add Friend
             </button>
           ) : (
             <span className="text-xs text-green-500">Request Sent</span>
           )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row items-center gap-6 w-full md:w-auto">
        {/* Stars */}
        <div className="flex flex-col items-center md:items-start gap-1">
          <span className="text-xs text-gray-500 uppercase tracking-wider font-bold">Rating</span>
          <StarRating rating={rating} onRatingChange={onRate} size={24} />
        </div>

        {/* Tags */}
        <div className="flex flex-col items-center md:items-start gap-1">
          <span className="text-xs text-gray-500 uppercase tracking-wider font-bold">Feedback</span>
          <div className="flex gap-2">
            {TAGS.map(tag => {
              const isActive = tags.includes(tag.id)
              const Icon = tag.icon
              return (
                <button
                  key={tag.id}
                  onClick={() => onToggleTag(tag.id)}
                  title={tag.label}
                  className={`p-2 rounded-lg border transition-all
                    ${isActive 
                      ? 'bg-primary-900/40 border-primary-500 text-primary-400' 
                      : 'bg-gray-700/30 border-gray-700 text-gray-500 hover:text-gray-300'
                    }`}
                >
                  <Icon size={16} />
                </button>
              )
            })}
          </div>
        </div>

        {/* Report */}
        <button 
          onClick={onReport}
          className="p-2 text-gray-600 hover:text-red-400 transition-colors ml-0 md:ml-4"
          title="Report Player"
        >
          <Flag size={18} />
        </button>
      </div>
    </div>
  )
}
