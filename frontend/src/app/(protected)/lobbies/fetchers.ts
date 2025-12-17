import { createClient } from '@/lib/supabase/client'
import { Lobby } from '@/types/matchmaking'

export async function getLobbies(filters?: { game_id?: string, status?: string }) {
  const supabase = createClient()
  let query = supabase
    .from('lobbies')
    .select('*, lobby_members(count)')
    .eq('status', 'open')
    .order('created_at', { ascending: false })

  if (filters?.game_id) {
    query = query.eq('game_id', filters.game_id)
  }

  const { data, error } = await query
  
  if (error) throw error
  return data as unknown as (Lobby & { lobby_members: { count: number }[] })[]
}

export async function getLobby(id: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('lobbies')
    .select(`
      *,
      lobby_members (
        *,
        user:users (
          username,
          avatar_url,
          reputation_score
        )
      )
    `)
    .eq('id', id)
    .single()

  if (error) return null
  return data
}
