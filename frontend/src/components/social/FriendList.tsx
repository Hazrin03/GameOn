'use client'

import { Friendship } from '@/types/social'
import { FriendCard } from './FriendCard'
import { FriendRecommendations } from './FriendRecommendations'
import { useState } from 'react'

interface FriendListProps {
  friends: Friendship[]
  requests: Friendship[]
}

export function FriendList({ friends, requests }: FriendListProps) {
  const [tab, setTab] = useState<'friends' | 'requests' | 'suggestions'>('friends')

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-700 pb-1">
        <button 
          onClick={() => setTab('friends')}
          className={`pb-3 px-1 font-medium text-sm transition-colors relative
            ${tab === 'friends' ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
        >
          All Friends
          <span className="ml-2 bg-gray-800 text-gray-300 px-2 py-0.5 rounded-full text-xs">
            {friends.length}
          </span>
          {tab === 'friends' && <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-primary-500"></div>}
        </button>
        <button 
          onClick={() => setTab('requests')}
          className={`pb-3 px-1 font-medium text-sm transition-colors relative
            ${tab === 'requests' ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
        >
          Requests
          {requests.length > 0 && (
             <span className="ml-2 bg-red-600 text-white px-2 py-0.5 rounded-full text-xs">
               {requests.length}
             </span>
          )}
          {tab === 'requests' && <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-primary-500"></div>}
        </button>
        <button 
          onClick={() => setTab('suggestions')}
          className={`pb-3 px-1 font-medium text-sm transition-colors relative
            ${tab === 'suggestions' ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
        >
          Suggestions
          {tab === 'suggestions' && <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-primary-500"></div>}
        </button>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {tab === 'friends' && (
           friends.length > 0 ? (
             friends.map(f => <FriendCard key={f.id} friendship={f} variant="friend" />)
           ) : (
             <div className="py-12 text-center text-gray-500">
               No friends yet. Search for players to add them!
             </div>
           )
        )}

        {tab === 'requests' && (
           requests.length > 0 ? (
             requests.map(f => <FriendCard key={f.id} friendship={f} variant="request" />)
           ) : (
             <div className="py-12 text-center text-gray-500">
               No pending requests.
             </div>
           )
        )}

        {tab === 'suggestions' && (
          <div className="w-full">
            <FriendRecommendations variant="inline" />
          </div>
        )}
      </div>
    </div>
  )
}
