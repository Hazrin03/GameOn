import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Avatar } from '@/components/ui/Avatar'
import { GAMES } from '@/lib/constants/games'
import { Gamepad2, MapPin, Trophy, Activity } from 'lucide-react'

interface PublicProfilePageProps {
  params: {
    username: string
  }
}

export default async function PublicProfilePage({ params }: PublicProfilePageProps) {
  const supabase = createClient()
  const username = params.username
  
  console.log("DEBUG: Fetching profile for username:", username)

  // Fetch public profile including Level and XP
  const { data: profile, error } = await supabase
    .from('users')
    .select('id, username, full_name, avatar_url, bio, location, created_at, level, xp')
    .eq('username', username)
    .single()

  console.log("DEBUG: Profile Data:", profile)
  console.log("DEBUG: Error:", error)

  if (!profile) {
    console.log("DEBUG: Profile not found, returning 404")
    notFound()
  }

  // Fetch public game identities
  const { data: identities } = await supabase
    .from('game_identities')
    .select('id, platform, handle, metadata')
    .eq('user_id', profile.id)

  // Fallback values for Level/XP if not set
  const level = profile.level || 1
  const xp = profile.xp || 0
  const xpToNextLevel = level * 100 // Simple formula: Level * 100 XP to advance
  const xpPercentage = Math.min((xp / xpToNextLevel) * 100, 100)

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto bg-gray-800 rounded-xl overflow-hidden border border-gray-700 shadow-2xl">
        {/* Header Banner */}
        <div className="h-32 bg-gradient-to-r from-primary-900 to-gray-900"></div>

        <div className="px-8 pb-8">
          {/* Avatar & Header Info */}
          <div className="relative flex items-end -mt-12 mb-6">
            <div className="p-1 bg-gray-800 rounded-full">
               <Avatar 
                 src={profile.avatar_url ?? null} 
                 alt={profile.username || 'User'} 
                 size={128} 
                 className="border-4 border-gray-800"
               />
            </div>
            <div className="ml-6 mb-2 flex-1">
              <div className="flex justify-between items-end">
                <div>
                  <h1 className="text-3xl font-bold text-white">{profile.username}</h1>
                  <p className="text-gray-400">Member since {new Date(profile.created_at).getFullYear()}</p>
                </div>
                {/* Level Badge */}
                <div className="flex flex-col items-end">
                  <div className="flex items-center space-x-2 text-primary-400">
                    <Trophy size={20} />
                    <span className="text-xl font-bold text-white">Lvl {level}</span>
                  </div>
                </div>
              </div>
              
              {/* XP Bar */}
              <div className="mt-3 w-full max-w-md">
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>XP</span>
                  <span>{xp} / {xpToNextLevel}</span>
                </div>
                <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary-500 transition-all duration-500"
                    style={{ width: `${xpPercentage}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Left: Bio & Activity */}
            <div className="md:col-span-2 space-y-8">
              {/* Bio */}
              <div>
                <h2 className="text-lg font-semibold text-white mb-2">About</h2>
                <p className="text-gray-300 whitespace-pre-wrap bg-gray-700/20 p-4 rounded-lg border border-gray-700/50">
                  {profile.bio || "No bio provided."}
                </p>
              </div>

              {/* Recent Activity (Placeholder) */}
              <div>
                <div className="flex items-center space-x-2 mb-4">
                  <Activity size={20} className="text-primary-400" />
                  <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
                </div>
                
                <div className="bg-gray-700/20 rounded-lg border border-gray-700/50 p-8 text-center">
                  <p className="text-gray-500">No recent matches found.</p>
                  <p className="text-xs text-gray-600 mt-1">Play matches to see your history here!</p>
                </div>
              </div>
            </div>

            {/* Right: Sidebar Info */}
            <div className="space-y-6">
               {/* Location */}
               {profile.location && (
                 <div className="flex items-center text-gray-300">
                   <MapPin size={18} className="mr-2 text-gray-500" />
                   <span>{profile.location}</span>
                 </div>
               )}

               {/* Game Profiles */}
               <div className="bg-gray-700/30 p-4 rounded-lg border border-gray-700">
                 <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">Game Profiles</h3>
                 
                 {identities && identities.length > 0 ? (
                   <div className="space-y-4">
                     {identities.map((id: any) => {
                       const gameConfig = GAMES.find(g => g.id === id.platform)
                       return (
                         <div key={id.id} className="bg-gray-800/50 p-3 rounded border border-gray-700">
                           <div className="flex items-center space-x-2 mb-2">
                             <Gamepad2 size={16} className="text-primary-500" />
                             <div>
                               <p className="text-sm font-bold text-white">{gameConfig?.label || id.platform}</p>
                               <p className="text-xs text-gray-400">{id.handle}</p>
                             </div>
                           </div>
                           
                           {/* Metadata */}
                           {id.metadata && (
                             <div className="grid grid-cols-2 gap-1 text-xs mt-2">
                               {Object.entries(id.metadata).map(([key, value]) => {
                                 const fieldConfig = gameConfig?.fields.find(f => f.name === key)
                                 const label = fieldConfig?.label || key
                                 const displayValue = Array.isArray(value) ? value.join(', ') : value
                                 return (
                                   <div key={key}>
                                     <span className="text-gray-500">{label}: </span>
                                     <span className="text-gray-300">{displayValue as any}</span>
                                   </div>
                                 )
                               })}
                             </div>
                           )}
                         </div>
                       )
                     })}
                   </div>
                 ) : (
                   <p className="text-sm text-gray-500 italic">No game profiles linked.</p>
                 )}
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
