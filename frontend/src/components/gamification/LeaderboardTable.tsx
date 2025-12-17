'use client';

import React from 'react';
import { LeaderboardEntry } from '@/types/gamification';
import { LeaderboardRow } from './LeaderboardRow';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  currentUserId?: string;
  title?: string;
}

export function LeaderboardTable({ entries, currentUserId, title = "Global Rankings" }: LeaderboardTableProps) {
  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold flex items-center gap-2">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {entries.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No rankings available yet.
          </div>
        ) : (
          entries.map((entry) => (
            <LeaderboardRow
              key={entry.user_id}
              entry={entry}
              isCurrentUser={entry.user_id === currentUserId}
            />
          ))
        )}
      </CardContent>
    </Card>
  );
}
