'use server'

import { createClient } from '@/lib/supabase/server'
import { createLobbySchema, type CreateLobbyFormData } from '@/lib/validations/matchmaking'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function createLobby(data: CreateLobbyFormData) {
  const result = createLobbySchema.safeParse(data)
  if (!result.success) return { error: 'Invalid data' }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Check if user is already in a lobby (FR-006)
  // MVP: Just check if they host one. Ideally check membership too.
  const { data: existingHost } = await supabase
    .from('lobbies')
    .select('id')
    .eq('host_id', user.id)
    .neq('status', 'closed')
    .single()

  if (existingHost) return { error: 'You are already hosting a lobby.' }

  // Create Lobby
  const { data: lobby, error: lobbyError } = await supabase
    .from('lobbies')
    .insert({
      host_id: user.id,
      game_id: result.data.game_id,
      title: result.data.title,
      description: result.data.description,
      max_players: result.data.max_players,
      requirements: result.data.requirements || {},
      status: 'open',
    })
    .select()
    .single()

  if (lobbyError) return { error: lobbyError.message }

  // Add Host as Member
  const { error: memberError } = await supabase
    .from('lobby_members')
    .insert({
      lobby_id: lobby.id,
      user_id: user.id,
      role: 'host'
    })

  if (memberError) return { error: 'Failed to join own lobby' }

  redirect(`/lobby/${lobby.id}`)
}

export async function joinLobby(lobbyId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Check if full
  const { data: lobby } = await supabase
    .from('lobbies')
    .select('id, max_players, status, lobby_members(count)')
    .eq('id', lobbyId)
    .single()

  if (!lobby) return { error: 'Lobby not found' }
  if (lobby.status !== 'open') return { error: 'Lobby is not open' }
  
  // Get actual count
  const { count } = await supabase
    .from('lobby_members')
    .select('*', { count: 'exact', head: true })
    .eq('lobby_id', lobbyId)

  if ((count || 0) >= lobby.max_players) return { error: 'Lobby is full' }

  const { error } = await supabase
    .from('lobby_members')
    .insert({
      lobby_id: lobbyId,
      user_id: user.id,
      role: 'member'
    })

  if (error) {
    if (error.code === '23505') return { error: 'Already a member' }
    return { error: error.message }
  }

  redirect(`/lobby/${lobbyId}`)
}

export async function leaveLobby(lobbyId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('lobby_members')
    .delete()
    .eq('lobby_id', lobbyId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  // If host leaves, maybe close lobby? (Future improvement)
  
  revalidatePath(`/lobby/${lobbyId}`)
  redirect('/lobbies')
}

export async function kickMember(lobbyId: string, userId: string) {
  const supabase = createClient()
  // RLS handles permission check (must be host)
  const { error } = await supabase
    .from('lobby_members')
    .delete()
    .eq('lobby_id', lobbyId)
    .eq('user_id', userId)

  if (error) return { error: error.message }
  revalidatePath(`/lobby/${lobbyId}`)
  return { success: true }
}

export async function updateLobbyStatus(lobbyId: string, status: 'open' | 'closed' | 'in_game') {
  const supabase = createClient()
  // RLS check implicitly handled
  const { error } = await supabase
    .from('lobbies')
    .update({ status })
    .eq('id', lobbyId)

  if (error) return { error: error.message }
  revalidatePath(`/lobby/${lobbyId}`)
  return { success: true }
}
