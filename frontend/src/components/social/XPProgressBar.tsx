'use client'

import { getRequiredXpForLevel } from '@/lib/utils/gamification'

interface XPProgressBarProps {
  xp: number
  level: number
}

export function XPProgressBar({ xp, level }: XPProgressBarProps) {
  // Use the progressive formula: Next Level Requirement = RoundDown(25 * (Level ^ 1.8), 5)
  const xpToNextLevel = getRequiredXpForLevel(level)
  const progress = Math.min((xp / xpToNextLevel) * 100, 100)

  return (
    <div className="w-full">
      <div className="flex justify-between text-[10px] text-gray-400 mb-1">
        <span>LVL {level}</span>
        <span>{Math.floor(xp)} / {xpToNextLevel} XP</span>
      </div>
      <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div 
          className="h-full bg-primary-500 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}
