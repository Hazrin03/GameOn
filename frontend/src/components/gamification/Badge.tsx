import React from 'react';
import { UnlockedAchievement } from '@/types/gamification';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Award, Lock } from 'lucide-react';
import Image from 'next/image';

interface BadgeProps {
  achievement?: UnlockedAchievement;
  locked?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function Badge({ achievement, locked = false, size = 'md' }: BadgeProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
  };

  const containerClass = `rounded-full flex items-center justify-center border-2 transition-all ${
    locked
      ? 'bg-muted border-muted-foreground/20 text-muted-foreground/50'
      : 'bg-primary/10 border-primary text-primary shadow-[0_0_10px_rgba(var(--primary),0.3)]'
  } ${sizeClasses[size]}`;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={containerClass}>
            {locked ? (
              <Lock className="w-1/2 h-1/2" />
            ) : achievement?.icon_url && achievement.icon_url.startsWith('http') ? (
              <div className="relative w-full h-full p-2">
                 {/* Placeholder for real images. Using generic icon if URL not valid/placeholder */}
                 <Image src={achievement.icon_url} alt={achievement.name} fill className="object-contain" />
              </div>
            ) : (
               <Award className="w-1/2 h-1/2" />
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <div className="text-sm">
            <p className="font-bold">{locked ? 'Locked' : achievement?.name}</p>
            <p className="text-xs text-muted-foreground">
              {locked ? '???' : achievement?.description}
            </p>
            {!locked && achievement?.unlocked_at && (
                <p className="text-[10px] text-muted-foreground mt-1" suppressHydrationWarning>
                    Unlocked: {new Date(achievement.unlocked_at).toLocaleDateString()}
                </p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
