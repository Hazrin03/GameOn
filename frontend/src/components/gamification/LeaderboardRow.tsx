import React from 'react';
import { LeaderboardEntry } from '@/types/gamification';
import { Avatar } from '@/components/ui/Avatar';
import { Trophy, Medal } from 'lucide-react';
import Link from 'next/link';

interface LeaderboardRowProps {
  entry: LeaderboardEntry;
  isCurrentUser?: boolean;
}

export function LeaderboardRow({ entry, isCurrentUser }: LeaderboardRowProps) {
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

      <div className="flex-1">
        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{entry.username}</h3>
        <p className="text-xs text-muted-foreground">Level {entry.level}</p>
      </div>

      <div className="text-right">
        <span className="font-mono font-bold text-primary" suppressHydrationWarning>{entry.xp.toLocaleString()}</span>
        <span className="text-xs text-muted-foreground ml-1">XP</span>
      </div>
    </Link>
  );
}
