'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { profileSchema, type ProfileFormData } from '@/lib/validations/profile'
import { UserProfile } from '@/types/auth'
import { updateProfile } from '@/app/(protected)/profile/actions'

interface ProfileFormProps {
  profile: UserProfile
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      bio: profile.bio || '',
      location: profile.location || '',
    },
  })

  const handleFormSubmit = async (data: ProfileFormData) => {
    setIsSubmitting(true)
    setMessage(null)
    try {
      const result = await updateProfile(data)
      if (result.error) {
        setMessage({ type: 'error', text: result.error })
      } else {
        setMessage({ type: 'success', text: 'Profile updated successfully!' })
      }
    } catch (e) {
      setMessage({ type: 'error', text: 'Failed to update profile' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6 bg-gray-800 p-6 rounded-lg border border-gray-700">
      <h2 className="text-xl font-bold text-white">Edit Profile</h2>
      
      {message && (
        <div className={`p-3 rounded-md text-sm ${message.type === 'success' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
          {message.text}
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Bio</label>
        <textarea
          {...register('bio')}
          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 h-32 resize-none"
          placeholder="Tell us about yourself..."
        />
        {errors.bio && <p className="text-xs text-red-400">{errors.bio.message}</p>}
        <p className="text-xs text-gray-500 text-right">Max 500 characters</p>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Location / Timezone</label>
        <input
          {...register('location')}
          type="text"
          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder="e.g. London, UK (GMT)"
        />
        {errors.location && <p className="text-xs text-red-400">{errors.location.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-2 px-4 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-medium disabled:opacity-50 transition-colors"
      >
        {isSubmitting ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  )
}