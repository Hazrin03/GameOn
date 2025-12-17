import { z } from 'zod'

export const createLobbySchema = z.object({
  game_id: z.string().min(1, 'Game is required'),
  title: z.string().min(3, 'Title must be at least 3 characters').max(50, 'Title too long'),
  description: z.string().max(200).optional(),
  max_players: z.coerce.number().min(2).max(10),
  requirements: z.object({
    rank_min: z.string().optional(),
    rank_max: z.string().optional(),
    mic_required: z.boolean().optional(),
  }).optional()
})

export type CreateLobbyFormData = z.infer<typeof createLobbySchema>

export const ratingSchema = z.object({
  rated_id: z.string().uuid(),
  stars: z.number().min(1).max(5),
  tags: z.array(z.string()).optional()
})

export const submitRatingsSchema = z.object({
  lobby_id: z.string().uuid(),
  ratings: z.array(ratingSchema)
})

export const reportSchema = z.object({
  lobby_id: z.string().uuid().optional(),
  reported_id: z.string().uuid(),
  reason: z.string().min(3, "Reason is required")
})
