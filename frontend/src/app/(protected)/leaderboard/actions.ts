'use server';

import { createClient } from '@/lib/supabase/server';
import { LeaderboardEntry, UnlockedAchievement } from '@/types/gamification';

export async function getGlobalLeaderboard(limit = 50): Promise<LeaderboardEntry[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('users')
    .select('id, username, avatar_url, level, xp')
    .order('xp', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching global leaderboard:', error);
    return [];
  }

  // Add rank index
  return data.map((user, index) => ({
    rank: index + 1,
    user_id: user.id,
    username: user.username,
    avatar_url: user.avatar_url,
    level: user.level,
    xp: user.xp,
  }));
}

export async function getUserAchievements(userId: string): Promise<UnlockedAchievement[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('user_achievements')
    .select(`
      unlocked_at,
      achievement:achievements (
        id,
        name,
        description,
        icon_url,
        xp_reward,
        created_at
      )
    `)
    .eq('user_id', userId)
    .order('unlocked_at', { ascending: false });

  if (error) {
    console.error('Error fetching user achievements:', error);
    return [];
  }

  // Flatten structure
  return data.map((item: any) => ({
    ...item.achievement,
    unlocked_at: item.unlocked_at,
  }));
}

export async function checkAndAwardAchievements(userId: string): Promise<void> {
  const supabase = createClient();

  // 1. Fetch current stats
  const { data: userProfile } = await supabase
    .from('users')
    .select('games_played')
    .eq('id', userId)
    .single();
    
  if (!userProfile) return;

  // 2. Fetch existing unlocked achievements
  const { data: existingMap } = await supabase
    .from('user_achievements')
    .select('achievement_id')
    .eq('user_id', userId);
    
  const unlockedIds = new Set(existingMap?.map(a => a.achievement_id) || []);
  const newUnlocks: string[] = [];

  // 3. Check Criteria

  // Achievement: FIRST_WIN (Renamed to First Game technically, but ID remains)
  if (!unlockedIds.has('FIRST_WIN') && (userProfile.games_played || 0) >= 1) {
    newUnlocks.push('FIRST_WIN');
  }

  // Achievement: GAMES_10
  if (!unlockedIds.has('GAMES_10') && (userProfile.games_played || 0) >= 10) {
    newUnlocks.push('GAMES_10');
  }

  // Achievement: RATING_5 (Check if they have any 5 star ratings)
  if (!unlockedIds.has('RATING_5')) {
     const { count } = await supabase
        .from('match_ratings')
        .select('*', { count: 'exact', head: true })
        .eq('rated_id', userId)
        .eq('stars', 5);
     
     if (count && count > 0) {
        newUnlocks.push('RATING_5');
     }
  }

  // 4. Insert new unlocks
  if (newUnlocks.length > 0) {
    const { error } = await supabase
      .from('user_achievements')
      .insert(
        newUnlocks.map(id => ({
          user_id: userId,
          achievement_id: id
        }))
      );
      
    if (error) {
        console.error('Error awarding achievements:', error);
    } else {
        // Optional: Send realtime notification or return list for Toast
    }
  }
}
