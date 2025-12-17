'use client'

import { useState, useEffect } from 'react'
import { Search, UserPlus, Check, Clock, X } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { searchUsers, sendFriendRequest } from '@/app/(protected)/friends/actions'

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

export function FriendSearch() {
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 500)
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [requesting, setRequesting] = useState<string | null>(null)

  useEffect(() => {
    async function doSearch() {
      if (debouncedQuery.length < 2) {
        setResults([])
        return
      }
      setLoading(true)
      const data = await searchUsers(debouncedQuery)
      setResults(data)
      setLoading(false)
    }
    doSearch()
  }, [debouncedQuery])

  const handleAdd = async (userId: string) => {
    setRequesting(userId)
    await sendFriendRequest(userId)
    // Optimistic update
    setResults(prev => prev.map(u => 
      u.id === userId ? { ...u, friendship_status: 'pending_sent' } : u
    ))
    setRequesting(null)
  }

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-bold text-white text-lg">Find Players</h2>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
        <input 
          type="text" 
          placeholder="Search by username..." 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-gray-900 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white focus:ring-2 focus:ring-primary-500 outline-none"
        />
      </div>

      <div className="space-y-2 min-h-[50px]">
        {loading && <p className="text-gray-500 text-center text-sm">Searching...</p>}
        
        {!loading && query.length >= 2 && results.length === 0 && (
          <p className="text-gray-500 text-center text-sm">No players found.</p>
        )}

        {results.map(user => (
          <div key={user.id} className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg hover:bg-gray-700/50 transition-colors">
            <div className="flex items-center gap-3">
              <Avatar src={user.avatar_url} alt={user.username} size={32} />
              <div>
                <p className="text-white font-medium text-sm">{user.username}</p>
                <p className="text-xs text-primary-400">Lvl {user.level || 1}</p>
              </div>
            </div>

            <div>
              {user.friendship_status === 'none' && (
                <button 
                  onClick={() => handleAdd(user.id)}
                  disabled={requesting === user.id}
                  className="p-1.5 bg-primary-600 hover:bg-primary-500 text-white rounded transition-colors"
                  title="Add Friend"
                >
                  <UserPlus size={16} />
                </button>
              )}
              {user.friendship_status === 'pending_sent' && (
                <span className="flex items-center gap-1 text-xs text-gray-400">
                  <Clock size={14} /> Sent
                </span>
              )}
              {user.friendship_status === 'pending_received' && (
                <span className="text-xs text-green-400">Request received</span>
              )}
              {user.friendship_status === 'accepted' && (
                <span className="flex items-center gap-1 text-xs text-green-500">
                  <Check size={14} /> Friend
                </span>
              )}
               {user.friendship_status === 'blocked' && (
                <span className="flex items-center gap-1 text-xs text-red-500">
                  <X size={14} /> Blocked
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
