'use client';

import React, { useState } from 'react';
import { LeaderboardEntry, ReputationLeaderboardEntry } from '@/types/gamification';
import { LeaderboardTable } from './LeaderboardTable';
import { ReputationTable } from './ReputationTable';

interface LeaderboardManagerProps {
  xpLeaderboard: LeaderboardEntry[];
  reputationLeaderboard: ReputationLeaderboardEntry[];
  currentUserId: string;
}

export function LeaderboardManager({ xpLeaderboard, reputationLeaderboard, currentUserId }: LeaderboardManagerProps) {
  const [activeTab, setActiveTab] = useState<'xp' | 'reputation'>('reputation'); // Default to Reputation as requested? Or XP? Prompt didn't specify default. Reputation is the new shiny.

  return (
    <div className="space-y-6">
      <div className="flex justify-center">
        <div className="bg-gray-800 p-1 rounded-lg inline-flex">
          <button
            onClick={() => setActiveTab('xp')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'xp' 
                ? 'bg-primary-600 text-white shadow-lg' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            XP Rank
          </button>
          <button
            onClick={() => setActiveTab('reputation')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'reputation' 
                ? 'bg-primary-600 text-white shadow-lg' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Reputation Rank
          </button>
        </div>
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        {activeTab === 'xp' ? (
          <div className="space-y-4">
             <div className="text-center space-y-1 mb-6">
                <h2 className="text-2xl font-bold text-white">Top Players (XP)</h2>
                <p className="text-gray-400">Based on total experience points earned.</p>
             </div>
             <LeaderboardTable 
                entries={xpLeaderboard} 
                currentUserId={currentUserId} 
                title="" // Handled above
             />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-center space-y-1 mb-6">
                <h2 className="text-2xl font-bold text-white">Top Rated (Reputation)</h2>
                <p className="text-gray-400">Calculated from Ratings, Reliability, and Community Contribution.</p>
             </div>
             <ReputationTable 
                entries={reputationLeaderboard} 
                currentUserId={currentUserId} 
                title="" 
             />
          </div>
        )}
      </div>
    </div>
  );
}
