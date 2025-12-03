'use server'

import { createClient } from '@/lib/supabase/server'
import { profileSchema, type ProfileFormData, gameIdentityBaseSchema, type GameIdentityFormData, MAX_FILE_SIZE, ACCEPTED_IMAGE_TYPES } from '@/lib/validations/profile'
import { revalidatePath } from 'next/cache'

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
