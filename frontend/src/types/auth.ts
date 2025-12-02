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

export interface UserProfile {
  id: string
  username: string
  full_name: string | null
  avatar_url: string | null
  onboarding_status: OnboardingStatus
  created_at: string
  updated_at: string
}

// Placeholder for Zod schemas which will be implemented in lib/validations/auth.ts
// but we can define the types here if we want shared types.
// For now, let's keep the schemas in lib/validations.
