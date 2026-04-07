'use client';

import React from 'react';
import { ReputationLeaderboardEntry } from '@/types/gamification';
import { ReputationRow } from './ReputationRow';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ReputationTableProps {
  entries: ReputationLeaderboardEntry[];
  currentUserId?: string;
  title?: string;
}

export function ReputationTable({ entries, currentUserId, title = "Reputation Rankings" }: ReputationTableProps) {
  return (
    <Card className="w-full max-w-3xl mx-auto border-none bg-transparent shadow-none">
      <CardContent className="space-y-2 p-0">
        {entries.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground bg-card rounded-lg border">
            No rankings available yet.
          </div>
        ) : (
          entries.map((entry) => (
            <ReputationRow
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
