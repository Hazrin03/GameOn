'use client'

import { Avatar } from '@/components/ui/Avatar'
import { Crown, UserPlus, Check, Clock, Shield } from 'lucide-react'
import { useState, useEffect } from 'react'
import { sendFriendRequest } from '@/app/(protected)/friends/actions'
import { kickMember } from '@/app/(protected)/lobbies/actions'
import Link from 'next/link'

interface LobbyMemberRowProps {
  member: {
    user_id: string
    role: 'host' | 'member'
    joined_at: string
    user?: {
      username: string
      avatar_url: string | null
      reputation_score?: number
    }
  }
  currentUserId: string
  isHost: boolean
  lobbyId: string
  lobbyStatus: string
  initialFriendStatus: 'none' | 'friend' | 'pending_sent' | 'pending_received' | 'blocked' | 'self'
  isOnline?: boolean
}

export function LobbyMemberRow({
  member,
  currentUserId,
  isHost,
  lobbyId,
  lobbyStatus,
  initialFriendStatus,
  isOnline = true // Default to true for now as requested by user flow (can be mocked)
}: LobbyMemberRowProps) {
  const [friendStatus, setFriendStatus] = useState(initialFriendStatus)
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleAddFriend = async () => {
    setLoading(true)
    const res = await sendFriendRequest(member.user_id)
    if (res.success) {
      setFriendStatus('pending_sent')
    } else {
        // Handle error (alert or toast)
        console.error(res.error)
    }
    setLoading(false)
  }

  return (
    <div className="p-4 flex items-center justify-between hover:bg-gray-750 transition-colors">
      <Link href={`/profile/${member.user_id}`} className="flex items-center gap-3 group">
        <Avatar src={member.user?.avatar_url ?? null} alt={member.user?.username || 'User'} className="group-hover:opacity-80 transition-opacity" />
        <div>
          <p className="text-white font-medium flex items-center gap-2 group-hover:text-primary-400 transition-colors">
            {member.user?.username}
            {member.role === 'host' && <Crown size={14} className="text-yellow-500" />}
            {member.user?.reputation_score !== undefined && (
              <span className="flex items-center gap-1 text-xs text-yellow-400 bg-yellow-900/20 px-1.5 py-0.5 rounded border border-yellow-900/50">
                <span className="text-[10px]">★</span>
                {member.user.reputation_score.toFixed(1)}
              </span>
            )}
            <span className={`text-xs px-1.5 py-0.5 rounded border ${isOnline ? 'text-green-400 bg-green-900/20 border-green-900/50' : 'text-red-400 bg-red-900/20 border-red-900/50'}`}>
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </p>
          <p className="text-xs text-gray-500">
            Joined {mounted ? new Date(member.joined_at).toLocaleTimeString() : '...'}
          </p>
        </div>
      </Link>
      
      <div className="flex items-center gap-2">
        {/* Friend Actions (Only if not self) */}
        {friendStatus !== 'self' && (
            <>
                {friendStatus === 'none' && (
                    <button 
                        onClick={handleAddFriend}
                        disabled={loading}
                        className="text-primary-400 hover:text-white p-2 hover:bg-primary-900/20 rounded transition-colors"
                        title="Add Friend"
                    >
                        <UserPlus size={18} />
                    </button>
                )}
                {friendStatus === 'friend' && (
                    <span className="text-green-500 p-2" title="Friend">
                        <Check size={18} />
                    </span>
                )}
                 {friendStatus === 'pending_sent' && (
                    <span className="text-gray-500 p-2" title="Request Sent">
                        <Clock size={18} />
                    </span>
                )}
                 {friendStatus === 'pending_received' && (
                    <span className="text-green-400 p-2" title="Request Received">
                        <UserPlus size={18} />
                    </span>
                )}
            </>
        )}

        {/* Host Actions */}
        {isHost && member.user_id !== currentUserId && lobbyStatus === 'open' && (
          <form action={async () => {
             await kickMember(lobbyId, member.user_id)
          }}>
            <button className="text-xs text-red-400 hover:text-red-300 border border-red-900/50 px-2 py-1 rounded hover:bg-red-900/20 ml-2">
              Kick
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
