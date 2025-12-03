import { z } from 'zod'

export interface OnboardingStatus {
  steps: {
    upload_avatar: boolean
    add_game: boolean
    verify_email: boolean
  }
  dismissed: boolean
  completed: boolean
}

export interface GameIdentity {
  id: string
  user_id: string
  platform: string // This now stores the Game ID (e.g., 'valorant')
  handle: string
  metadata: Record<string, any> // Dynamic fields based on game
  created_at: string
}

export interface UserProfile {
  id: string
  username: string
  full_name: string | null
  avatar_url: string | null
  bio: string | null
  location: string | null
  // genres: string[] | null // Removed
  onboarding_status: OnboardingStatus
  created_at: string
  updated_at: string
  game_identities?: GameIdentity[]
}
