'use client'

import { useState } from 'react'
import { LobbyCard } from './LobbyCard'
import { GAMES } from '@/lib/constants/games'
import { Search, Filter } from 'lucide-react'

interface LobbyListProps {
  lobbies: any[]
}

export function LobbyList({ lobbies }: LobbyListProps) {
  // Filters are now handled by parent component (wizard) in the new flow,
  // but we keep basic client-side filtering here for robustness if needed.
  return (
    <div className="space-y-6">
      {/* List - 1 per row */}
      <div className="grid grid-cols-1 gap-4">
        {lobbies.map(lobby => (
          <LobbyCard key={lobby.id} lobby={lobby} />
        ))}
        {lobbies.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-500 bg-gray-800/50 rounded-lg border border-gray-700 border-dashed">
            <Search size={48} className="mx-auto mb-4 opacity-20" />
            <p>No lobbies found matching your filters.</p>
          </div>
        )}
      </div>
    </div>
  )
}