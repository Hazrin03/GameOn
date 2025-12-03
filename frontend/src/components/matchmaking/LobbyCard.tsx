import { Lobby } from '@/types/matchmaking'
import { GAMES } from '@/lib/constants/games'
import Link from 'next/link'
import { Users, Mic } from 'lucide-react'
import { joinLobby } from '@/app/(protected)/lobbies/actions'

interface LobbyCardProps {
  lobby: Lobby & { lobby_members: { count: number }[] }
}

export function LobbyCard({ lobby }: LobbyCardProps) {
  const game = GAMES.find(g => g.id === lobby.game_id)
  const memberCount = lobby.lobby_members?.[0]?.count || 0
  const isFull = memberCount >= lobby.max_players

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors flex flex-col h-full">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-bold text-primary-400 uppercase tracking-wider">{game?.label || lobby.game_id}</span>
        <div className="flex items-center text-gray-400 text-xs">
          <Users size={14} className="mr-1" />
          <span>{memberCount}/{lobby.max_players}</span>
        </div>
      </div>

      <h3 className="text-white font-bold text-lg mb-1 truncate">{lobby.title}</h3>
      
      <div className="flex flex-wrap gap-2 mb-4 min-h-[24px]">
        {lobby.requirements.mic_required && (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-700 text-gray-300">
            <Mic size={10} className="mr-1" /> Mic
          </span>
        )}
        {lobby.requirements.rank_min && (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-900/30 text-yellow-500 border border-yellow-700/30">
            {lobby.requirements.rank_min}+
          </span>
        )}
      </div>

      <div className="mt-auto">
        <form action={joinLobby.bind(null, lobby.id)}>
          <button 
            disabled={isFull}
            className={`w-full py-2 rounded text-sm font-bold transition-colors
              ${isFull 
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
                : 'bg-primary-600 hover:bg-primary-700 text-white'
              }`}
          >
            {isFull ? 'Full' : 'Join Squad'}
          </button>
        </form>
      </div>
    </div>
  )
}
