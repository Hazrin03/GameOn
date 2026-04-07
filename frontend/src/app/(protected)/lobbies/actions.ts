'use server'

import { createClient } from '@/lib/supabase/server'
import { createLobbySchema, type CreateLobbyFormData } from '@/lib/validations/matchmaking'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { GAMES } from '@/lib/constants/games'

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

export async function sendMessage(lobbyId: string, content: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data, error } = await supabase
    .from('lobby_messages')
    .insert({
      lobby_id: lobbyId,
      user_id: user.id,
      content: content.trim()
    })
    .select()
    .single()

  if (error) return { error: error.message }
  return { success: true, data }
}

export async function joinLobby(lobbyId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  // Check if lobby is open and not full
  const { data: lobby, error: lobbyError } = await supabase
    .from('lobbies')
    .select('status, max_players, lobby_members(count), game_id, requirements')
    .eq('id', lobbyId)
    .single()

  if (lobbyError || !lobby) return { error: 'Lobby not found' }
  if (lobby.status !== 'open') return { error: 'Lobby is not open' }

  // --- Rank Verification ---
  const requirements = lobby.requirements as any
  const requiredRank = requirements?.rank || requirements?.rank_min

  if (requiredRank && requiredRank !== 'Any') {
    // Fetch user's rank for this game
    const { data: identity } = await supabase
      .from('game_identities')
      .select('metadata')
      .eq('user_id', user.id)
      .eq('platform', lobby.game_id)
      .single()

    if (!identity) {
      return { error: 'Requirement not met: Add your game identity first!' }
    }

    const userRank = identity.metadata?.rank
    if (!userRank) {
      return { error: 'Requirement not met: Rank not found in your profile.' }
    }

    // Compare Ranks
    const game = GAMES.find(g => g.id === lobby.game_id)
    const rankField = game?.fields.find(f => f.name === 'rank')
    
    if (rankField && rankField.options) {
      const options = rankField.options as readonly string[]
      const userRankIndex = options.indexOf(userRank)
      const requiredRankIndex = options.indexOf(requiredRank)

      if (userRankIndex < requiredRankIndex) {
        return { error: `Requirement not met: Minimum rank ${requiredRank} required.` }
      }
    }
  }
  
  // @ts-ignore
  const currentCount = lobby.lobby_members[0]?.count || 0
  if (currentCount >= lobby.max_players) return { error: 'Lobby is full' }

  // Check if already a member
  const { data: existingMember } = await supabase
    .from('lobby_members')
    .select('id')
    .eq('lobby_id', lobbyId)
    .eq('user_id', user.id)
    .single()

  if (existingMember) return { error: 'Already a member' }

  const { error } = await supabase
    .from('lobby_members')
    .insert({
      lobby_id: lobbyId,
      user_id: user.id,
      role: 'member'
    })

  if (error) return { error: error.message }

  // System Message
  await supabase.from('lobby_messages').insert({
    lobby_id: lobbyId,
    user_id: null, // System
    content: `${user.email?.split('@')[0] || 'A user'} joined the lobby.`
  })

  revalidatePath('/home')
  revalidatePath(`/lobby/${lobbyId}`)
  return { success: true }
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

  // System Message
  await supabase.from('lobby_messages').insert({
    lobby_id: lobbyId,
    user_id: null, // System
    content: `${user.email?.split('@')[0] || 'A user'} left the lobby.`
  })

  revalidatePath('/home')
  revalidatePath(`/lobby/${lobbyId}`)
  redirect('/home')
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
