import { z } from 'zod'

export const profileSchema = z.object({
  bio: z.string().max(500, 'Bio must be less than 500 characters').optional(),
  location: z.string().max(100, 'Location must be less than 100 characters').optional(),
})

export type ProfileFormData = z.infer<typeof profileSchema>

// Dynamic Game Profile Schema is handled in the form logic now, 
// but we keep a base schema for the core fields.
export const gameIdentityBaseSchema = z.object({
  platform: z.string().min(1, 'Game selection is required'),
  handle: z.string().min(1, 'In-game ID/Handle is required'),
})

export type GameIdentityFormData = z.infer<typeof gameIdentityBaseSchema> & {
  metadata: Record<string, any>
}

// Max file size: 2MB
export const MAX_FILE_SIZE = 2 * 1024 * 1024
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']