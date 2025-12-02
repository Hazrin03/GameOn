'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateOnboardingStep(step: 'upload_avatar' | 'add_game' | 'verify_email', completed: boolean) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  // Get current status first to merge? 
  // Or we can use jsonb_set in SQL, but supabase-js simple update might overwrite if not careful?
  // We'll fetch, merge, update.
  const { data: profile, error: fetchError } = await supabase
    .from('users')
    .select('onboarding_status')
    .eq('id', user.id)
    .single()

  if (fetchError || !profile) return { error: 'Profile not found' }

  const currentStatus = profile.onboarding_status as any // Type assertion needed
  const newStatus = {
    ...currentStatus,
    steps: {
      ...currentStatus.steps,
      [step]: completed,
    },
  }

  // Check completion
  const allCompleted = Object.values(newStatus.steps).every(Boolean)
  newStatus.completed = allCompleted

  const { error: updateError } = await supabase
    .from('users')
    .update({ onboarding_status: newStatus })
    .eq('id', user.id)

  if (updateError) return { error: updateError.message }

  revalidatePath('/')
  return { success: true }
}

export async function dismissMission() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  const { data: profile } = await supabase
    .from('users')
    .select('onboarding_status')
    .eq('id', user.id)
    .single()
    
  if (!profile) return

  const currentStatus = profile.onboarding_status as any
  const newStatus = {
    ...currentStatus,
    dismissed: true,
  }

  await supabase.from('users').update({ onboarding_status: newStatus }).eq('id', user.id)
  revalidatePath('/')
}
