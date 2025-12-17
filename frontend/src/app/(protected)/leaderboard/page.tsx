import React from 'react';
import { getGlobalLeaderboard } from './actions';
import { LeaderboardTable } from '@/components/gamification/LeaderboardTable';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function LeaderboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  const leaderboardData = await getGlobalLeaderboard();

  return (
    <div className="container py-8 space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Leaderboard</h1>
        <p className="text-muted-foreground">
          See who dominates the GameOn arena.
        </p>
      </div>

      <LeaderboardTable 
        entries={leaderboardData} 
        currentUserId={user.id} 
      />
    </div>
  );
}
