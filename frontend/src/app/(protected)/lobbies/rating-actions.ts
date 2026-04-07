'use server'

import { createClient } from '@/lib/supabase/server'
import { submitRatingsSchema, reportSchema } from '@/lib/validations/matchmaking'
import { checkAndAwardAchievements } from '@/app/(protected)/leaderboard/actions'
import { calculateLevelUpdate } from '@/lib/utils/gamification'
import { z } from 'zod'

export async function submitRatings(data: z.infer<typeof submitRatingsSchema>) {
  const result = submitRatingsSchema.safeParse(data)
  if (!result.success) return { error: 'Invalid data' }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Verify membership (optional but good)
  // Insert ratings
  const ratingsToInsert = result.data.ratings.map(r => ({
    lobby_id: result.data.lobby_id,
    rater_id: user.id,
    rated_id: r.rated_id,
    stars: r.stars,
    tags: r.tags || []
  }))

  const { error } = await supabase
    .from('match_ratings')
    .insert(ratingsToInsert)

  if (error) {
    if (error.code === '23505') return { error: 'You have already rated these players.' }
    return { error: error.message }
  }

  // Update reputation (naive implementation: simple average update)
  // In a real app, this would be a trigger or scheduled job to avoid race conditions/perf issues
  // But for MVP:
  for (const r of ratingsToInsert) {
    const { data: currentUser } = await supabase
      .from('users')
      .select('reputation_score, games_played')
      .eq('id', r.rated_id)
      .single()
    
    if (currentUser) {
      const currentScore = currentUser.reputation_score || 5
      const games = currentUser.games_played || 0
      const newScore = ((currentScore * games) + r.stars) / (games + 1)
      
      await supabase.from('users').update({
        reputation_score: newScore,
        games_played: games + 1
      }).eq('id', r.rated_id)

      // Check achievements for the Rated User (e.g. they might have gotten 5 stars)
      await checkAndAwardAchievements(r.rated_id);
    }
  }

  // Award XP to Rater (User Story 2)
  // Simple logic: 50 XP per completed match/rating session
  const { data: userProfile } = await supabase
    .from('users')
    .select('xp, level')
    .eq('id', user.id)
    .single()

  if (userProfile) {
    const xpGain = 50
    const { newXp, newLevel } = calculateLevelUpdate(
      userProfile.xp || 0,
      userProfile.level || 1,
      xpGain
    )
    
    await supabase.from('users').update({
      xp: newXp,
      level: newLevel
    }).eq('id', user.id)

    // Check achievements for the Rater
    await checkAndAwardAchievements(user.id);
  }

  return { success: true }
}

export async function submitReport(data: z.infer<typeof reportSchema>) {
  const result = reportSchema.safeParse(data)
  if (!result.success) return { error: 'Invalid data' }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('user_reports')
    .insert({
      lobby_id: result.data.lobby_id,
      reporter_id: user.id,
      reported_id: result.data.reported_id,
      reason: result.data.reason
    })

  if (error) return { error: error.message }
  return { success: true }
}
