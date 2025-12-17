import { createClient } from '@/lib/supabase/server'
import { GameProfileManager } from '@/components/profile/GameProfileManager'
import { BadgeGrid } from '@/components/gamification/BadgeGrid'
import { getUserAchievements } from '@/app/(protected)/leaderboard/actions'
import { EditableProfileHeader } from '@/components/profile/EditableProfileHeader'
import { GameIdentity } from '@/types/auth'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function ProfilePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  // Fetch profile
  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  // Fetch game identities
  const { data: identities } = await supabase
    .from('game_identities')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })

  // Fetch achievements
  const achievements = await getUserAchievements(user.id)

  // Fallback values for Level/XP if not set
  const level = profile.level || 1
  const xp = profile.xp || 0
  const xpToNextLevel = Math.floor((25 * Math.pow(level, 1.8)) / 5) * 5
  const xpPercentage = Math.min((xp / xpToNextLevel) * 100, 100)

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center space-x-4">
          <Link 
            href="/home" 
            className="p-2 bg-gray-800 rounded-full text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
          >
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-3xl font-bold text-white">Your Profile</h1>
        </div>

        {/* Editable Header (Bio, Stats, Avatar) */}
        <EditableProfileHeader 
          profile={profile}
          level={level}
          xp={xp}
          xpToNextLevel={xpToNextLevel}
          xpPercentage={xpPercentage}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column: Achievements (Swapped) */}
          <div className="space-y-6">
             <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden p-4">
               <h3 className="font-bold text-white mb-4">Achievements</h3>
               <BadgeGrid achievements={achievements} />
             </div>
          </div>

          {/* Right Column: Game Profiles (Swapped) */}
          <div className="md:col-span-2 space-y-8">
            <GameProfileManager identities={(identities || []) as GameIdentity[]} />
          </div>
        </div>
      </div>
    </div>
  )
}
