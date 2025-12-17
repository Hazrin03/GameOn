import React from 'react';
import { UnlockedAchievement } from '@/types/gamification';
import { Badge } from './Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Award } from 'lucide-react';

interface BadgeGridProps {
  achievements: UnlockedAchievement[];
}

export function BadgeGrid({ achievements }: BadgeGridProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Award className="w-5 h-5 text-primary" />
          Achievements ({achievements.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {achievements.length === 0 ? (
          <p className="text-sm text-muted-foreground">No achievements unlocked yet. Play some games!</p>
        ) : (
          <div className="flex flex-wrap gap-4">
            {achievements.map((ach) => (
              <Badge key={ach.id} achievement={ach} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
