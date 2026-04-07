import { createClient } from '@/lib/supabase/server'
import { getProfileData, getRelationshipStatus } from '@/app/(protected)/profile/actions'
import { EditableProfileHeader } from '@/components/profile/EditableProfileHeader'
import { ProfileActions, type RelationshipStatus } from '@/components/profile/ProfileActions'
import { BadgeGrid } from '@/components/gamification/BadgeGrid'
import { GameProfileManager } from '@/components/profile/GameProfileManager'
import { GameIdentity } from '@/types/auth'
import Link from 'next/link'
import { ArrowLeft, UserX } from 'lucide-react'
import { redirect } from 'next/navigation'
import { getRequiredXpForLevel } from '@/lib/utils/gamification'

export default async function UserProfilePage({ params }: { params: { userId: string } }) {
  const supabase = createClient()
  const { data: { user: currentUser } } = await supabase.auth.getUser()
  
  if (!currentUser) redirect('/auth/login')
  
  // If it's my own ID, redirect to the main profile page
  if (params.userId === currentUser.id) {
    redirect('/profile')
  }

  const data = await getProfileData(params.userId)
  const status = await getRelationshipStatus(currentUser.id, params.userId) as RelationshipStatus
  
  if (status === 'blocked' || !data) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-8">
        <div className="text-center space-y-4">
          <UserX size={64} className="mx-auto text-gray-600" />
          <h1 className="text-2xl font-bold text-white">
            {status === 'blocked' ? 'Profile Unavailable' : 'User Not Found'}
          </h1>
          <p className="text-gray-400">
            {status === 'blocked' 
              ? 'You do not have permission to view this profile.' 
              : 'The profile you are looking for does not exist or is unavailable.'}
          </p>
          <Link href="/home" className="inline-block text-primary-400 hover:underline">Return Home</Link>
        </div>
      </div>
    )
  }

  const { profile, identities, achievements, reportCount, mvpCount } = data

  // Logic for level/xp
  const level = profile.level || 1
  const xp = profile.xp || 0
  const xpToNextLevel = getRequiredXpForLevel(level)
  const xpPercentage = Math.min((xp / xpToNextLevel) * 100, 100)

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <Link 
              href="/home" 
              className="p-2 bg-gray-800 rounded-full text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
            >
              <ArrowLeft size={24} />
            </Link>
            <h1 className="text-3xl font-bold text-white">Profile</h1>
          </div>
          
          <ProfileActions 
            userId={params.userId} 
            status={status} 
          />
        </div>

        {/* Profile Header */}
        <EditableProfileHeader 
          profile={profile}
          level={level}
          xp={xp}
          xpToNextLevel={xpToNextLevel}
          xpPercentage={xpPercentage}
          isReadOnly={true}
          reportCount={reportCount}
          mvpCount={mvpCount}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column: Achievements */}
          <div className="space-y-6">
             <BadgeGrid achievements={achievements} />
          </div>

          {/* Right Column: Game Profiles */}
          <div className="md:col-span-2 space-y-8">
            <GameProfileManager 
              identities={identities as GameIdentity[]} 
              isReadOnly={true} 
            />
          </div>
        </div>
      </div>
    </div>
  )
}
