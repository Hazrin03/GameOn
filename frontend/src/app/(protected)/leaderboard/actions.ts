'use server';

import { createClient } from '@/lib/supabase/server';
import { LeaderboardEntry, ReputationLeaderboardEntry, UnlockedAchievement } from '@/types/gamification';

export async function getGlobalLeaderboard(limit = 50): Promise<LeaderboardEntry[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('users')
    .select('id, username, avatar_url, level, xp')
    .order('level', { ascending: false })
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

export async function getReputationLeaderboard(limit = 50): Promise<ReputationLeaderboardEntry[]> {
  const supabase = createClient();

  // 1. Fetch Users (Limit to 100 recent active for prototype performance)
  const { data: users } = await supabase
    .from('users')
    .select('id, username, avatar_url, updated_at')
    .limit(100);

  if (!users) return [];

  // 2. Fetch Aggregated Data (Doing this in loop is N+1, but efficiently done via parallel promises or single big fetch if tables small)
  // For better perf with Supabase JS without RPC, we fetch ALL relevant table data and map in JS.
  // Assuming prototype scale (< 1000 rows).

  // Fetch all ratings
  const { data: allRatings } = await supabase.from('match_ratings').select('rated_id, stars');
  
  // Fetch all hosted lobbies
  const { data: allHosted } = await supabase.from('lobbies').select('host_id');

  // Fetch all lobby memberships with status
  const { data: allMemberships } = await supabase.from('lobby_members').select('user_id, lobby:lobbies(status)');

  // Helper to filter by user
  const getUserData = (userId: string) => {
    // Ratings
    const userRatings = allRatings?.filter(r => r.rated_id === userId) || [];
    const ratingCount = userRatings.length;
    const ratingSum = userRatings.reduce((a, b) => a + (b.stars || 0), 0);
    const avgRating = ratingCount > 0 ? ratingSum / ratingCount : 0;
    
    // Weighted Rating (Bayesian-ish): (Avg * Count) / (Count + 2) -- heavily penalizes low count
    // Formula requested: "Weighted Average Rating". 
    // Let's use: (AvgRating * Count + 3.0 * 1) / (Count + 1) -> Pulls towards 3.0 if low data?
    // User said: "ensure high number of positive reviews outranks... single review".
    // Implementation: Score = Average * (1 - 1/(Count + 1))
    const weightedRating = avgRating * (1 - (1 / (ratingCount + 1)));

    // Hosting
    const hostedCount = allHosted?.filter(h => h.host_id === userId).length || 0;

    // Completion Rate
    const memberships = allMemberships?.filter(m => m.user_id === userId) || [];
    const joinedCount = memberships.length;
    // @ts-ignore
    const completedCount = memberships.filter(m => m.lobby?.status === 'closed').length; // Assuming 'closed' means completed
    const completionRate = joinedCount > 0 ? completedCount / joinedCount : 0; // Default 0 or 1? New user reliability is unknown. Let's say 1.0 (innocent until proven guilty)? No, 0.0 means "no track record". User Formula: 0.2 weight.
    
    // Recent Activity (Decay)
    const lastActive = new Date(users.find(u => u.id === userId)?.updated_at || 0).getTime();
    const now = Date.now();
    const daysSince = (now - lastActive) / (1000 * 60 * 60 * 24);
    const recentScore = 1 / (Math.max(0, daysSince) + 1); // 1.0 if now, 0.5 if 1 day ago...

    return { weightedRating, completionRate, hostedCount, recentScore, avgRating };
  };

  // Find Max Hosted for normalization
  const maxHosted = Math.max(...users.map(u => allHosted?.filter(h => h.host_id === u.id).length || 0), 1);

  // Calculate Scores
  const rankedUsers = users.map(user => {
    const stats = getUserData(user.id);
    
    // Normalize Hosting: count / max
    const normHosting = stats.hostedCount / maxHosted;

    // Normalize components to 0-100 scale for "Percentage Contribution" logic
    // Rating (0-5) -> x20 -> 0-100
    // Completion (0-1) -> x100 -> 0-100
    // Hosting (0-1) -> x100 -> 0-100
    // Recent (0-1) -> x100 -> 0-100

    const scoreRating = stats.weightedRating * 20;
    const scoreCompletion = stats.completionRate * 100;
    const scoreHosting = normHosting * 100;
    const scoreRecent = stats.recentScore * 100;

    // Formula: (Rating * 0.6) + (Completion * 0.2) + (Hosting * 0.1) + (Recent * 0.1)
    const finalScore = 
      (scoreRating * 0.6) + 
      (scoreCompletion * 0.2) + 
      (scoreHosting * 0.1) + 
      (scoreRecent * 0.1);

    return {
      user_id: user.id,
      username: user.username,
      avatar_url: user.avatar_url,
      final_score: finalScore,
      avg_rating: stats.avgRating,
      completion_rate: stats.completionRate,
      hosted_count: stats.hostedCount
    };
  });

  // Sort and Top N
  return rankedUsers
    .sort((a, b) => b.final_score - a.final_score)
    .slice(0, limit)
    .map((u, i) => ({ ...u, rank: i + 1 }));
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
