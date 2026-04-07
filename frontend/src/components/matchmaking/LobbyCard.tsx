'use client'

import { Lobby } from '@/types/matchmaking'
import { GAMES } from '@/lib/constants/games'
import Link from 'next/link'
import { Users, Mic, Shield, Swords, Info, AlertCircle } from 'lucide-react'
import { joinLobby } from '@/app/(protected)/lobbies/actions'
import { useFormState, useFormStatus } from 'react-dom'

interface LobbyCardProps {
  lobby: Lobby & { lobby_members: { count: number }[] }
}

const initialState: { error?: string; success?: boolean } = {
  error: undefined,
  success: false
}

function JoinButton({ isFull }: { isFull: boolean }) {
  const { pending } = useFormStatus()
  
  return (
    <button 
      disabled={isFull || pending}
      type="submit"
      className={`w-full py-3 rounded-xl text-sm font-bold transition-all transform active:scale-95
        ${isFull 
          ? 'bg-gray-700 text-gray-500 cursor-not-allowed border border-gray-600' 
          : 'bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-900/20'
        } ${pending ? 'opacity-70 cursor-wait' : ''}`}
    >
      {pending ? 'Joining...' : isFull ? 'Lobby Full' : 'Join Squad'}
    </button>
  )
}

export function LobbyCard({ lobby }: LobbyCardProps) {
  const [state, formAction] = useFormState(async () => {
    return await joinLobby(lobby.id)
  }, initialState)

  const game = GAMES.find(g => g.id === lobby.game_id)
  const memberCount = lobby.lobby_members?.[0]?.count || 0
  const isFull = memberCount >= lobby.max_players

  // Helper to render requirement badges
  const renderRequirement = (key: string, value: any) => {
    if (!value || value === 'No Mic' || value === 'Off') return null;

    let icon = <Info size={14} className="mr-1.5" />;
    let label = "";

    if (key === 'mic' || key === 'mic_required') {
      icon = <Mic size={14} className="mr-1.5" />;
      label = "Mic Required";
    } else if (key === 'rank' || key === 'rank_min') {
      if (value === 'Any' || !value) {
        icon = <Shield size={14} className="mr-1.5" />;
        label = "Open for All";
      } else {
        icon = <Shield size={14} className="mr-1.5" />;
        label = `Rank: ${value}+`;
      }
    } else if (key === 'role' || key === 'roles_needed') {
      icon = <Swords size={14} className="mr-1.5" />;
      label = Array.isArray(value) ? value.join(', ') : value;
    } else {
      // For other dynamic fields
      const field = game?.fields.find(f => f.name === key);
      label = `${field?.label || key}: ${value}`;
    }

    return (
      <span key={key} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gray-700/50 text-gray-300 border border-gray-600">
        {icon} {label}
      </span>
    );
  };

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-primary-500/50 transition-all hover:bg-gray-800/80 flex flex-col md:flex-row md:items-center gap-6">
      {/* Left: Game Info & Title */}
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 bg-primary-500/10 text-primary-400 text-[10px] font-bold uppercase tracking-widest rounded border border-primary-500/20">
            {game?.label || lobby.game_id}
          </span>
          <div className="flex items-center text-gray-500 text-xs font-medium">
            <Users size={14} className="mr-1.5" />
            <span>{memberCount} / {lobby.max_players} Players</span>
          </div>
        </div>
        <h3 className="text-xl font-bold text-white tracking-tight">{lobby.title}</h3>
        {lobby.description && (
          <p className="text-sm text-gray-400 line-clamp-1">{lobby.description}</p>
        )}
      </div>

      {/* Middle: All Requirements */}
      <div className="flex-[1.5] flex flex-wrap gap-2 items-center">
        {Object.entries(lobby.requirements).map(([key, value]) => renderRequirement(key, value))}
        {/* If game has rank but it's not in requirements, show it's open */}
        {game?.fields.some(f => f.name === 'rank') && !lobby.requirements.rank && !lobby.requirements.rank_min && renderRequirement('rank', 'Any')}
      </div>

      {/* Right: Join Button */}
      <div className="md:w-56 shrink-0 flex flex-col gap-2">
        {state?.error && (
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-red-400 bg-red-950/20 p-2 rounded border border-red-500/20 animate-in fade-in slide-in-from-top-1">
            <AlertCircle size={14} className="shrink-0" />
            <span>{state.error}</span>
          </div>
        )}
        
        <form action={formAction}>
          <JoinButton isFull={isFull} />
        </form>
      </div>
    </div>
  )
}
