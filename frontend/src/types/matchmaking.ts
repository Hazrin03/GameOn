export interface LobbyRequirements {
  rank_min?: string
  rank_max?: string
  roles_needed?: string[]
  mic_required?: boolean
  [key: string]: any
}

export interface Lobby {
  id: string
  host_id: string
  game_id: string
  title: string
  description: string | null
  requirements: LobbyRequirements
  status: 'open' | 'full' | 'in_game' | 'closed'
  max_players: number
  created_at: string
  updated_at: string
}

export interface LobbyMember {
  id: string
  lobby_id: string
  user_id: string
  role: 'host' | 'member'
  joined_at: string
  user?: {
    username: string
    avatar_url: string | null
    reputation_score?: number
  }
}

export interface LobbyWithMembers extends Lobby {
  members: LobbyMember[]
  host?: {
    username: string
    avatar_url: string | null
  }
}

export interface MatchRating {
  id: string
  lobby_id: string
  rater_id: string
  rated_id: string
  stars: number
  tags: string[] | null
  created_at: string
}
