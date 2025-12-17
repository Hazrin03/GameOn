'use server'

import { createClient } from '@/lib/supabase/server'

export async function getRecommendedLobbies() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  // Fetch all open lobbies (limit 20 for performance)
  // We sort by created_at desc to show newest first
  const { data: lobbies } = await supabase
    .from('lobbies')
    .select('*, lobby_members(count)')
    .eq('status', 'open')
    .order('created_at', { ascending: false })
    .limit(20)

  return lobbies || []
}
