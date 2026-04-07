'use server'

import { createClient } from '@/lib/supabase/server'
import { profileSchema, type ProfileFormData, gameIdentityBaseSchema, type GameIdentityFormData, MAX_FILE_SIZE, ACCEPTED_IMAGE_TYPES } from '@/lib/validations/profile'
import { revalidatePath } from 'next/cache'
import { updateOnboardingStep } from '@/app/onboarding/actions'

export async function updateProfile(data: ProfileFormData) {
  const result = profileSchema.safeParse(data)
  if (!result.success) {
    return { error: 'Invalid data' }
  }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('users')
    .update({
      bio: result.data.bio,
      location: result.data.location,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)

  if (error) return { error: error.message }
  
  revalidatePath('/profile')
  return { success: true }
}

export async function uploadAvatar(formData: FormData) {
  const file = formData.get('file') as File
  if (!file) return { error: 'No file provided' }

  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) return { error: 'Invalid file type' }
  if (file.size > MAX_FILE_SIZE) return { error: 'File too large' }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Cache busting strategy: filename-{timestamp}
  const timestamp = Date.now()
  const fileExt = file.name.split('.').pop()
  const fileName = `${user.id}/avatar-${timestamp}.${fileExt}`

  // 1. List existing to delete old ones (keep bucket clean)
  const { data: existingFiles } = await supabase.storage.from('avatars').list(user.id)
  if (existingFiles && existingFiles.length > 0) {
    const filesToRemove = existingFiles.map(f => `${user.id}/${f.name}`)
    await supabase.storage.from('avatars').remove(filesToRemove)
  }

  // 2. Upload new
  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(fileName, file, { upsert: true })

  if (uploadError) return { error: uploadError.message }

  // 3. Get Public URL
  const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName)

  // 4. Update User Profile
  const { error: updateError } = await supabase
    .from('users')
    .update({ avatar_url: publicUrl, updated_at: new Date().toISOString() })
    .eq('id', user.id)

  if (updateError) return { error: updateError.message }

  // Update onboarding mission
  await updateOnboardingStep('upload_avatar', true)

  revalidatePath('/profile')
  return { success: true }
}

export async function addGameIdentity(data: GameIdentityFormData) {
  // Validate base fields
  const result = gameIdentityBaseSchema.safeParse(data)
  if (!result.success) return { error: 'Invalid data' }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('game_identities')
    .insert({
      user_id: user.id,
      platform: result.data.platform,
      handle: result.data.handle,
      metadata: data.metadata || {}, // Insert metadata
    })

  if (error) {
    console.error("Error adding game identity:", error)
    // Check for unique constraint violation
    if (error.code === '23505') {
      return { error: 'You have already added this platform.' }
    }
    return { error: error.message }
  }

  // Update onboarding mission
  await updateOnboardingStep('add_game', true)

  revalidatePath('/profile')
  return { success: true }
}

export async function removeGameIdentity(identityId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('game_identities')
    .delete()
    .eq('id', identityId)
    .eq('user_id', user.id) // Extra safety check

  if (error) return { error: error.message }

  revalidatePath('/profile')
  return { success: true }
}

export async function getProfileData(userId: string) {
  const supabase = createClient()
  
  // 1. Fetch User Profile
  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()

  if (profileError || !profile) return null

  // 2. Fetch Game Identities
  const { data: identities } = await supabase
    .from('game_identities')
    .select('*')
    .eq('user_id', userId)

  // 3. Fetch Achievements (Hydrated)
  const { data: userAchievements } = await supabase
    .from('user_achievements')
    .select(`
      unlocked_at,
      achievement:achievements(*)
    `)
    .eq('user_id', userId)

  const hydratedAchievements = userAchievements?.map((ua: any) => ({
    ...ua.achievement,
    unlocked_at: ua.unlocked_at
  })) || []

  // 4. Fetch Report Count
  const { count: reportCount } = await supabase
    .from('user_reports')
    .select('*', { count: 'exact', head: true })
    .eq('reported_id', userId)

  // 5. Fetch MVP Count
  const { count: mvpCount } = await supabase
    .from('match_ratings')
    .select('*', { count: 'exact', head: true })
    .eq('rated_id', userId)
    .contains('tags', ['mvp'])

  return {
    profile,
    identities: identities || [],
    achievements: hydratedAchievements,
    reportCount: reportCount || 0,
    mvpCount: mvpCount || 0
  }
}

export async function getRelationshipStatus(currentUserId: string, targetUserId: string) {
  if (currentUserId === targetUserId) return 'self'

  const supabase = createClient()
  const { data: friendship } = await supabase
    .from('friendships')
    .select('*')
    .or(`and(user_id_1.eq.${currentUserId},user_id_2.eq.${targetUserId}),and(user_id_1.eq.${targetUserId},user_id_2.eq.${currentUserId})`)
    .single()

  if (!friendship) return 'stranger'
  if (friendship.status === 'accepted') return 'friend'
  if (friendship.status === 'blocked') return 'blocked'
  
  if (friendship.status === 'pending') {
    return friendship.user_id_1 === currentUserId ? 'pending_sent' : 'pending_received'
  }

  return 'stranger'
}
