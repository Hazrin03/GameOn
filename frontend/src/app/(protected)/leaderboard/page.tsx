import React from 'react';
import { getGlobalLeaderboard, getReputationLeaderboard } from './actions';
import { LeaderboardManager } from '@/components/gamification/LeaderboardManager';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function LeaderboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  const [xpData, repData] = await Promise.all([
    getGlobalLeaderboard(),
    getReputationLeaderboard()
  ]);

  return (
    <div className="container py-8 space-y-8">
      <div className="flex flex-col gap-2 text-center mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-white font-gaming">Leaderboard</h1>
        <p className="text-gray-400">
          See who dominates the GameOn arena.
        </p>
      </div>

      <LeaderboardManager 
        xpLeaderboard={xpData}
        reputationLeaderboard={repData}
        currentUserId={user.id}
      />
    </div>
  );
}
