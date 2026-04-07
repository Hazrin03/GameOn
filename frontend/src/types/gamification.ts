import { Database } from './supabase';

export type Achievement = Database['public']['Tables']['achievements']['Row'];
export type UserAchievement = Database['public']['Tables']['user_achievements']['Row'];

// Hydrated type for display
export interface UnlockedAchievement extends Achievement {
  unlocked_at: string;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  username: string;
  avatar_url: string | null;
  level: number;
  xp: number;
}

export interface ReputationLeaderboardEntry {
  rank: number;
  user_id: string;
  username: string;
  avatar_url: string | null;
  final_score: number;
  avg_rating: number;
  completion_rate: number;
  hosted_count: number;
}