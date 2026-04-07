'use client'

import { useState } from 'react'
import { 
  UserPlus, 
  UserMinus, 
  UserX, 
  MessageSquare, 
  Check, 
  X,
  Clock,
  Loader2
} from 'lucide-react'
import { 
  sendFriendRequest, 
  cancelFriendRequest, 
  acceptFriendRequest, 
  declineFriendRequest, 
  removeFriend,
  blockUser
} from '@/app/(protected)/friends/actions'

export type RelationshipStatus = 'self' | 'friend' | 'stranger' | 'pending_sent' | 'pending_received' | 'blocked'

interface ProfileActionsProps {
  userId: string
  status: RelationshipStatus
  onStatusChange?: (newStatus: RelationshipStatus) => void
}

export function ProfileActions({ userId, status, onStatusChange }: ProfileActionsProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleAction = async (action: () => Promise<any>, newStatus: RelationshipStatus) => {
    setIsLoading(true)
    try {
      const result = await action()
      if (!result?.error) {
        onStatusChange?.(newStatus)
      } else {
        alert(result.error)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoading(false)
    }
  }

  if (status === 'self') return null

  if (status === 'blocked') {
    return (
      <div className="flex items-center space-x-2">
        <span className="text-sm text-red-400 bg-red-900/20 px-3 py-1.5 rounded-md border border-red-900/30 flex items-center gap-2">
          <UserX size={16} />
          User Blocked
        </span>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap gap-3">
      {status === 'stranger' && (
        <button
          onClick={() => handleAction(() => sendFriendRequest(userId), 'pending_sent')}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="animate-spin" size={18} /> : <UserPlus size={18} />}
          Add Friend
        </button>
      )}

      {status === 'pending_sent' && (
        <button
          onClick={() => handleAction(() => cancelFriendRequest(userId), 'stranger')}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Clock size={18} />}
          Cancel Request
        </button>
      )}

      {status === 'pending_received' && (
        <>
          <button
            onClick={() => handleAction(() => acceptFriendRequest(userId), 'friend')}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />}
            Accept
          </button>
          <button
            onClick={() => handleAction(() => declineFriendRequest(userId), 'stranger')}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
          >
            <X size={18} />
            Decline
          </button>
        </>
      )}

      {status === 'friend' && (
        <>
          <button
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
          >
            <MessageSquare size={18} />
            Message
          </button>
          <button
            onClick={() => handleAction(() => removeFriend(userId), 'stranger')}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="animate-spin" size={18} /> : <UserMinus size={18} />}
            Remove
          </button>
        </>
      )}

      <button
        onClick={() => handleAction(() => blockUser(userId), 'blocked')}
        disabled={isLoading}
        className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-red-400 hover:bg-red-900/10 rounded-lg transition-colors disabled:opacity-50"
      >
        <UserX size={18} />
        Block
      </button>
    </div>
  )
}
