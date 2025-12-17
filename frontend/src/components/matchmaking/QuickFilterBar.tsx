'use client'

import { GAMES } from '@/lib/constants/games'

interface QuickFilterBarProps {
  selected: string | null
  onSelect: (id: string | null) => void
}

export function QuickFilterBar({ selected, onSelect }: QuickFilterBarProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      <button
        onClick={() => onSelect(null)}
        className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors
          ${selected === null 
            ? 'bg-white text-gray-900' 
            : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
          }`}
      >
        All Games
      </button>
      {GAMES.map((game) => (
        <button
          key={game.id}
          onClick={() => onSelect(game.id)}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors
            ${selected === game.id 
              ? 'bg-primary-600 text-white' 
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
            }`}
        >
          {game.label}
        </button>
      ))}
    </div>
  )
}
