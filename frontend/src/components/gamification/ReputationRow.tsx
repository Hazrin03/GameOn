import React from 'react';
import { ReputationLeaderboardEntry } from '@/types/gamification';
import { Avatar } from '@/components/ui/Avatar';
import { Trophy, Medal, Star, Activity, CheckCircle } from 'lucide-react';
import Link from 'next/link';

interface ReputationRowProps {
  entry: ReputationLeaderboardEntry;
  isCurrentUser?: boolean;
}

export function ReputationRow({ entry, isCurrentUser }: ReputationRowProps) {
  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-5 w-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-gray-400" />;
    if (rank === 3) return <Medal className="h-5 w-5 text-amber-700" />;
    return <span className="text-gray-500 font-mono w-5 text-center">{rank}</span>;
  };

  return (
    <Link
      href={`/profile/${entry.user_id}`}
      className={`flex items-center gap-4 p-4 rounded-lg border transition-colors ${
        isCurrentUser
          ? 'bg-primary/10 border-primary/50'
          : 'bg-card border-border hover:bg-accent/50 cursor-pointer'
      }`}
    >
      <div className="flex items-center justify-center w-8 font-bold text-lg">
        {getRankIcon(entry.rank)}
      </div>

      <Avatar src={entry.avatar_url} alt={entry.username} size={40} className="border" />

      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-foreground truncate">{entry.username}</h3>
        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
            <span className="flex items-center gap-1">
                <Star size={12} className="text-yellow-500 fill-yellow-500" /> 
                {entry.avg_rating.toFixed(1)}
            </span>
            <span className="flex items-center gap-1">
                <CheckCircle size={12} className="text-green-500" /> 
                {Math.round(entry.completion_rate * 100)}%
            </span>
             <span className="flex items-center gap-1">
                <Activity size={12} className="text-blue-500" /> 
                {entry.hosted_count}
            </span>
        </div>
      </div>

      <div className="text-right">
        <span className="font-mono font-bold text-primary">{entry.final_score.toFixed(2)}</span>
        <span className="text-xs text-muted-foreground ml-1">Score</span>
      </div>
    </Link>
  );
}
