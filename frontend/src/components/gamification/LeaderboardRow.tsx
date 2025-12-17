import React from 'react';
import { LeaderboardEntry } from '@/types/gamification';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Trophy, Medal } from 'lucide-react';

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
    <div
      className={`flex items-center gap-4 p-4 rounded-lg border transition-colors ${
        isCurrentUser
          ? 'bg-primary/10 border-primary/50'
          : 'bg-card border-border hover:bg-accent/50'
      }`}
    >
      <div className="flex items-center justify-center w-8 font-bold text-lg">
        {getRankIcon(entry.rank)}
      </div>

      <Avatar className="h-10 w-10 border">
        <AvatarImage src={entry.avatar_url || undefined} />
        <AvatarFallback>{entry.username[0]?.toUpperCase()}</AvatarFallback>
      </Avatar>

      <div className="flex-1">
        <h3 className="font-semibold text-foreground">{entry.username}</h3>
        <p className="text-xs text-muted-foreground">Level {entry.level}</p>
      </div>

      <div className="text-right">
        <span className="font-mono font-bold text-primary">{entry.xp.toLocaleString()}</span>
        <span className="text-xs text-muted-foreground ml-1">XP</span>
      </div>
    </div>
  );
}
