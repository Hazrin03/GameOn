import { createClient } from '@/lib/supabase/server'
import { ProfileForm } from '@/components/profile/ProfileForm'
import { AvatarUpload } from '@/components/profile/AvatarUpload'
import { GameProfileManager } from '@/components/profile/GameProfileManager'
import { UserProfile, GameIdentity } from '@/types/auth'
import Link from 'next/link'
import { ArrowLeft, Trophy, Activity } from 'lucide-react'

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

  // Fallback values for Level/XP if not set
  const level = profile.level || 1
  const xp = profile.xp || 0
  const xpToNextLevel = level * 100 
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

        {/* Header Stats (New) */}
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 flex flex-col md:flex-row items-center md:items-end gap-6">
           <AvatarUpload 
              currentUrl={profile?.avatar_url || null} 
              username={profile?.username || 'User'} 
            />
            <div className="flex-1 w-full">
               <div className="flex justify-between items-center mb-2">
                 <div>
                   <h2 className="text-2xl font-bold text-white">{profile.username}</h2>
                   <p className="text-gray-400 text-sm">Member since {new Date(profile.created_at).getFullYear()}</p>
                 </div>
                 <div className="flex items-center space-x-2 text-primary-400 bg-primary-900/20 px-3 py-1 rounded-full border border-primary-500/30">
                    <Trophy size={18} />
                    <span className="font-bold text-primary-100">Lvl {level}</span>
                 </div>
               </div>
               
               {/* XP Bar */}
               <div className="w-full">
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>XP Progress</span>
                  <span>{xp} / {xpToNextLevel}</span>
                </div>
                <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-primary-600 to-primary-400 transition-all duration-500"
                    style={{ width: `${xpPercentage}%` }}
                  />
                </div>
              </div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column: Game Profiles */}
          <div className="space-y-6">
            <GameProfileManager identities={(identities || []) as GameIdentity[]} />
          </div>

          {/* Right Column: Main Form & Activity */}
          <div className="md:col-span-2 space-y-8">
            <ProfileForm profile={profile as UserProfile} />

            {/* Recent Activity (New) */}
            <div>
                <div className="flex items-center space-x-2 mb-4">
                  <Activity size={20} className="text-primary-400" />
                  <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
                </div>
                
                <div className="bg-gray-800 rounded-lg border border-gray-700 p-8 text-center">
                  <p className="text-gray-500">No recent matches found.</p>
                  <p className="text-xs text-gray-600 mt-1">Play matches to see your history here!</p>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
