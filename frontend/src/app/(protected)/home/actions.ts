'use server'

import { createClient } from '@/lib/supabase/server'
import { calculateLevelUpdate } from '@/lib/utils/gamification'

export async function getUpcomingMatches() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data } = await supabase
    .from('lobbies')
    .select('*, lobby_members!inner(user_id)')
    .eq('lobby_members.user_id', user.id)
    .in('status', ['open', 'full', 'in_game'])
    .order('created_at', { ascending: false })

  return data || []
}

export async function getPastMatches() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  // 1. Get the past lobbies
  const { data: lobbies } = await supabase
    .from('lobbies')
    .select('*, lobby_members!inner(user_id)')
    .eq('lobby_members.user_id', user.id)
    .in('status', ['closed'])
    .order('updated_at', { ascending: false })
    .limit(5)

  if (!lobbies || lobbies.length === 0) return []

  // 2. Get the ratings the user has made for these lobbies
  const lobbyIds = lobbies.map(l => l.id)
  const { data: ratings } = await supabase
    .from('match_ratings')
    .select('lobby_id')
    .eq('rater_id', user.id)
    .in('lobby_id', lobbyIds)

  const ratedLobbyIds = new Set(ratings?.map(r => r.lobby_id) || [])

  // 3. Merge data
  return lobbies.map(lobby => ({
    ...lobby,
    hasRated: ratedLobbyIds.has(lobby.id)
  }))
}

export async function getUserStats() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { totalGames: 0, hoursPlayed: 0 }

  // Fetch timestamps of all closed lobbies for this user
  const { data } = await supabase
    .from('lobbies')
    .select('created_at, updated_at, lobby_members!inner(user_id)')
    .eq('lobby_members.user_id', user.id)
    .eq('status', 'closed')

  if (!data) return { totalGames: 0, hoursPlayed: 0 }

  const totalGames = data.length
  
  // Calculate total duration in milliseconds
  const totalDurationMs = data.reduce((acc, lobby) => {
    const start = new Date(lobby.created_at).getTime()
    const end = new Date(lobby.updated_at).getTime()
    return acc + (end - start)
  }, 0)

  // Convert to hours (1 hour = 3600000 ms) and round to 1 decimal place
  const hoursPlayed = Math.round((totalDurationMs / 3600000) * 10) / 10

  return { totalGames, hoursPlayed }
}

export async function getMissionStats() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { dailyGames: 0, weeklyGames: 0, dailyWins: 0, weeklyWins: 0 }

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
  
  const startOfWeek = new Date(now)
  startOfWeek.setDate(now.getDate() - now.getDay())
  startOfWeek.setHours(0, 0, 0, 0)
  const weekStart = startOfWeek.toISOString()

  // Fetch all closed lobbies where user was a member
  // Note: Optimally we'd filter by date in SQL, but for prototype we'll filter in JS 
  // if the dataset is small, or use simple range queries.
  // Let's use range queries for efficiency.
  
  const { data: lobbies } = await supabase
    .from('lobbies')
    .select('created_at, status, lobby_members!inner(user_id)')
    .eq('lobby_members.user_id', user.id)
    .in('status', ['closed', 'in_game']) // Include in_game for "Play" missions
    .gte('created_at', weekStart) // Fetch at least this week's data

  if (!lobbies) return { dailyGames: 0, weeklyGames: 0, dailyWins: 0, weeklyWins: 0 }

  let dailyGames = 0
  let weeklyGames = 0
  // Note: We don't track "Wins" natively in lobbies yet (no winner_id), 
  // so we'll simulate "Wins" as random or just equal to games for now 
  // OR we can't implement "Win" missions without schema changes.
  // User asked "you decide what the mission is". I'll stick to "Play" missions for safety,
  // or simple "Log in" (which is implicit).
  // Let's do "Play X Games".

  lobbies.forEach(lobby => {
    const created = new Date(lobby.created_at)
    if (created >= startOfWeek) {
      weeklyGames++
      if (created >= new Date(today)) {
        dailyGames++
      }
    }
  })

  return { dailyGames, weeklyGames }
}

export async function claimMissionReward(xpAmount: number) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false }

  // 1. Get current XP and Level
  const { data: profile } = await supabase
    .from('users')
    .select('xp, level')
    .eq('id', user.id)
    .single()
  
  if (!profile) return { success: false }

  const { newXp, newLevel } = calculateLevelUpdate(
    profile.xp || 0,
    profile.level || 1,
    xpAmount
  )

  const { error } = await supabase
    .from('users')
    .update({ xp: newXp, level: newLevel })
    .eq('id', user.id)

  if (error) {
    console.error("❌ XP CLAIM DATABASE ERROR:", error)
    return { success: false, error: error.message }
  }

  console.log(`✅ XP Claimed! User: ${user.id}, New Level: ${newLevel}, New XP: ${newXp}`)
  return { success: true, newLevel, newXp }
}

export async function syncUserLevel() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { data: profile } = await supabase
    .from('users')
    .select('xp, level')
    .eq('id', user.id)
    .single()

  if (!profile) return

  const { newXp, newLevel } = calculateLevelUpdate(
    profile.xp || 0,
    profile.level || 1,
    0 // Just sync current state
  )

  if (newLevel !== profile.level || newXp !== profile.xp) {
    await supabase
      .from('users')
      .update({ xp: newXp, level: newLevel })
      .eq('id', user.id)
    
    return { synced: true, newLevel, newXp }
  }

  return { synced: false }
}