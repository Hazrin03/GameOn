'use server'

import { createClient } from '@/lib/supabase/server'
import { GAMES } from '@/lib/constants/games'

export async function getRecommendedLobbies() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  // 1. Fetch User's Game Identities
  const { data: identities } = await supabase
    .from('game_identities')
    .select('platform, metadata')
    .eq('user_id', user.id)

  const userGames = identities || []

  // 2. Fetch all open lobbies (fetch more to allow sorting)
  const { data: lobbies } = await supabase
    .from('lobbies')
    .select('*, lobby_members(count)')
    .eq('status', 'open')
    .order('created_at', { ascending: false })
    .limit(50)

  if (!lobbies) return []

  // 3. Score and Sort Lobbies
  const scoredLobbies = lobbies.map(lobby => {
    let score = 0
    const lobbyGameId = lobby.game_id
    const identity = userGames.find(g => g.platform === lobbyGameId)

    // Criteria 1: Game Match (Highest Priority)
    if (identity) {
      score += 1000

      // Criteria 2: Can Join (Requirements Met)
      const requirements = lobby.requirements as any
      const requiredRank = requirements?.rank || requirements?.rank_min
      
      let canJoin = true

      // Check Rank Requirement
      if (requiredRank && requiredRank !== 'Any') {
        const userRank = identity.metadata?.rank
        const game = GAMES.find(g => g.id === lobbyGameId)
        const rankField = game?.fields.find(f => f.name === 'rank')
        
        if (rankField && rankField.options && userRank) {
           const options = rankField.options as readonly string[]
           const userRankIndex = options.indexOf(userRank)
           const requiredRankIndex = options.indexOf(requiredRank)

           if (userRankIndex < requiredRankIndex) {
             canJoin = false
           }
        } else if (!userRank) {
           // Has identity but no rank
           canJoin = false
        }
      }

      // Check Full
      // @ts-ignore
      const currentCount = lobby.lobby_members[0]?.count || 0
      if (currentCount >= lobby.max_players) {
        score -= 500 // Still show it, but lower priority than available ones
      } else if (canJoin) {
        score += 500 // Prioritize joinable lobbies for my games
      }
    }

    return { ...lobby, _score: score }
  })

  // Sort: Score DESC, then Created At DESC
  scoredLobbies.sort((a, b) => {
    if (b._score !== a._score) return b._score - a._score
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  return scoredLobbies
}
