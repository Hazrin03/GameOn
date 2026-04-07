'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { profileSchema, type ProfileFormData } from '@/lib/validations/profile'
import { UserProfile } from '@/types/auth'
import { updateProfile } from '@/app/(protected)/profile/actions'
import { AvatarUpload } from '@/components/profile/AvatarUpload'
import { Trophy, Edit2, Check, X, AlertCircle, Medal } from 'lucide-react'

interface EditableProfileHeaderProps {
  profile: UserProfile
  level: number
  xp: number
  xpToNextLevel: number
  xpPercentage: number
  isReadOnly?: boolean
  reportCount?: number
  mvpCount?: number
}

export function EditableProfileHeader({ 
  profile, 
  level, 
  xp, 
  xpToNextLevel, 
  xpPercentage,
  isReadOnly = false,
  reportCount = 0,
  mvpCount = 0
}: EditableProfileHeaderProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const showReportWarning = reportCount >= 3
  const showMvpBadge = mvpCount >= 3

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      bio: profile.bio || '',
      location: profile.location || '',
    },
  })

  const handleFormSubmit = async (data: ProfileFormData) => {
    if (isReadOnly) return;
    setIsSubmitting(true)
    try {
      const result = await updateProfile(data)
      if (!result.error) {
        setIsEditing(false)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setIsSubmitting(false)
    }
  }

  const toggleEdit = () => {
    if (isReadOnly) return;
    if (isEditing) {
      reset({
        bio: profile.bio || '',
        location: profile.location || '',
      })
    }
    setIsEditing(!isEditing)
  }

  return (
    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 flex flex-col md:flex-row items-start gap-6">
      <div className="relative">
        <AvatarUpload 
          currentUrl={profile?.avatar_url || null} 
          username={profile?.username || 'User'}
          disabled={isReadOnly}
        />
        
        {/* Community Marks */}
        <div className="absolute -top-2 -right-2 flex flex-col gap-1">
          {showReportWarning && (
            <div 
              className="bg-red-600 text-white p-1.5 rounded-full shadow-lg border-2 border-gray-800 animate-pulse" 
              title={`Warning: This user has been reported ${reportCount} times.`}
            >
              <AlertCircle size={16} strokeWidth={3} />
            </div>
          )}
          {showMvpBadge && (
            <div 
              className="bg-yellow-500 text-gray-900 p-1.5 rounded-full shadow-lg border-2 border-gray-800" 
              title={`Community MVP: Voted MVP ${mvpCount} times!`}
            >
              <Medal size={16} fill="currentColor" />
            </div>
          )}
        </div>
      </div>
      
      <div className="flex-1 w-full space-y-4">
        {/* Top Row: Username & Stats */}
        <div className="flex justify-between items-start">
          <div>
             <div className="flex items-center gap-3 mb-1">
                <h2 className="text-2xl font-bold text-white">{profile.username}</h2>
                {showMvpBadge && (
                  <span className="text-[10px] font-black bg-yellow-500 text-gray-900 px-2 py-0.5 rounded uppercase tracking-tighter">
                    MVP
                  </span>
                )}
                {showReportWarning && (
                  <span className="text-[10px] font-black bg-red-600 text-white px-2 py-0.5 rounded uppercase tracking-tighter">
                    Flagged
                  </span>
                )}
             </div>
             <p className="text-gray-400 text-sm mb-2">Member since {new Date(profile.created_at).getFullYear()}</p>
             
             {!isEditing && (
               <div className="text-sm text-gray-300">
                 {profile.location && <span className="block text-primary-400 mb-1">{profile.location}</span>}
                 <p className="italic opacity-80">{profile.bio || "No bio yet."}</p>
               </div>
             )}
          </div>

          <div className="flex flex-col items-end gap-2">
             <div className="flex items-center space-x-2 text-primary-400 bg-primary-900/20 px-3 py-1 rounded-full border border-primary-500/30">
                <Trophy size={16} />
                <span className="font-bold text-primary-100 text-sm">Lvl {level}</span>
             </div>
             
             {!isReadOnly && (
               <>
                 <button 
                   onClick={isEditing ? handleSubmit(handleFormSubmit) : toggleEdit}
                   disabled={isSubmitting}
                   className={`p-2 rounded-full transition-colors ${isEditing ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-700 text-gray-400 hover:text-white hover:bg-gray-600'}`}
                 >
                   {isEditing ? <Check size={18} /> : <Edit2 size={18} />}
                 </button>
                 {isEditing && (
                   <button 
                      onClick={toggleEdit} 
                      disabled={isSubmitting}
                      className="p-2 bg-red-900/20 text-red-400 rounded-full hover:bg-red-900/40"
                   >
                     <X size={18} />
                   </button>
                 )}
               </>
             )}
          </div>
        </div>

        {/* Edit Mode Fields */}
        {!isReadOnly && isEditing && (
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-3 p-4 bg-gray-900/50 rounded-lg border border-gray-700/50">
            <div>
              <label className="text-xs font-medium text-gray-400 mb-1 block">Location</label>
              <input
                {...register('location')}
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm text-white focus:ring-1 focus:ring-primary-500 outline-none"
                placeholder="Where are you based?"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-400 mb-1 block">Bio</label>
              <textarea
                {...register('bio')}
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm text-white focus:ring-1 focus:ring-primary-500 outline-none resize-none h-20"
                placeholder="Write something about yourself..."
              />
            </div>
          </form>
        )}

        {/* XP Bar */}
        <div className="w-full pt-2">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>XP Progress</span>
            <span>{xp} / {xpToNextLevel}</span>
          </div>
          <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary-600 to-primary-400 transition-all duration-500"
              style={{ width: `${xpPercentage}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
