'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, Plus, Users, Trophy, User } from 'lucide-react'

const NAV_ITEMS = [
  { label: 'Home', href: '/home', icon: Home },
  { label: 'Find Match', href: '/matchmaking/find', icon: Search },
  { label: 'Host Match', href: '/matchmaking/host', icon: Plus },
  { label: 'Friends', href: '/friends', icon: Users },
  { label: 'Leaderboard', href: '/leaderboard', icon: Trophy },
  { label: 'Profile', href: '/profile', icon: User },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden md:flex flex-col w-64 fixed inset-y-0 left-0 bg-gray-900 border-r border-gray-800 z-50">
      <div className="p-6 flex items-center gap-2">
        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center font-bold text-white">G</div>
        <span className="text-xl font-bold text-white">Game<span className="text-primary-500">On</span></span>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium
                ${isActive 
                  ? 'bg-primary-600/10 text-primary-400' 
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
            >
              <item.icon size={20} />
              {item.label}
              {item.label === 'Friends' && <FriendsBadge />}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <UserMiniProfile />
      </div>
    </aside>
  )
}

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { XPProgressBar } from '@/components/social/XPProgressBar'
import { Avatar } from '@/components/ui/Avatar'

function UserMiniProfile() {
  const [user, setUser] = useState<any>(null)
  
  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        supabase.from('users').select('*').eq('id', data.user.id).single().then(({ data: profile }) => {
           setUser(profile)
        })
      }
    })
  }, [])

  if (!user) return null

  return (
    <div className="flex flex-col gap-3">
       <div className="flex items-center gap-3">
         <Avatar src={user.avatar_url} size={40} />
         <div className="overflow-hidden">
           <p className="text-sm font-bold text-white truncate">{user.username}</p>
           <p className="text-xs text-primary-400">Level {user.level || 1}</p>
         </div>
       </div>
       <XPProgressBar xp={user.xp || 0} level={user.level || 1} />
    </div>
  )
}

function FriendsBadge() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if(data.user) {
        // Count incoming pending requests
        supabase
          .from('friendships')
          .select('*', { count: 'exact', head: true })
          .eq('user_id_2', data.user.id)
          .eq('status', 'pending')
          .then(({ count }) => setCount(count || 0))
      }
    })
  }, [])

  if (count === 0) return null
  return (
    <span className="ml-auto bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
      {count}
    </span>
  )
}
