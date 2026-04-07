import { Lobby } from '@/types/matchmaking'
import { GAMES } from '@/lib/constants/games'
import Link from 'next/link'
import { Calendar, Clock, ArrowRight, Star } from 'lucide-react'

interface MatchListProps {
  matches: any[]
  title: string
  emptyMessage: string
  type: 'upcoming' | 'past'
}

export function MatchList({ matches, title, emptyMessage, type }: MatchListProps) {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-gray-700 flex justify-between items-center">
        <h3 className="font-bold text-white">{title}</h3>
        {matches.length > 0 && (
          <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded-full">
            {matches.length}
          </span>
        )}
      </div>
      
      <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[400px]">
        {matches.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>{emptyMessage}</p>
            {type === 'upcoming' && (
              <Link href="/matchmaking/find" className="text-primary-400 text-sm hover:text-primary-300 mt-2 inline-block">
                Find a Match &rarr;
              </Link>
            )}
          </div>
        ) : (
          matches.map((match) => {
            const game = GAMES.find(g => g.id === match.game_id)
            const showRateAction = type === 'past' && match.status === 'closed' && !match.hasRated
            const isInGame = match.status === 'in_game'
            
            return (
              <Link 
                key={match.id} 
                href={`/lobby/${match.id}`}
                className={`block p-3 rounded-lg border transition-colors group relative ${
                  isInGame 
                    ? 'bg-primary-900/10 border-primary-500/50 hover:bg-primary-900/20' 
                    : 'bg-gray-700/30 border-gray-700 hover:bg-gray-700/60'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-bold text-primary-400 uppercase tracking-wider">
                        {game?.label || match.game_id}
                      </span>
                      {isInGame && (
                        <span className="flex items-center gap-1 text-[10px] font-black text-red-500 bg-red-950/30 px-1.5 py-0.5 rounded border border-red-900/50 animate-pulse">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                          LIVE
                        </span>
                      )}
                    </div>
                    <h4 className="text-white font-medium truncate">{match.title}</h4>
                  </div>
                  
                  {type === 'past' && match.hasRated ? (
                     <div className="flex items-center gap-1 text-yellow-500 text-xs bg-yellow-900/10 px-2 py-1 rounded-full border border-yellow-900/30">
                       <Star size={10} fill="currentColor" /> Rated
                     </div>
                  ) : showRateAction ? (
                     <span className="text-xs font-bold text-white bg-green-600 px-2 py-1 rounded-full animate-pulse shadow-lg shadow-green-900/20">
                       Rate Match
                     </span>
                  ) : (
                    <ArrowRight size={16} className="text-gray-500 group-hover:text-white transition-colors" />
                  )}
                </div>
                
                <div className="mt-2 flex items-center gap-4 text-xs text-gray-400">
                  <div className="flex items-center gap-1">
                    <Calendar size={12} />
                    <span suppressHydrationWarning>{new Date(match.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={12} />
                    <span suppressHydrationWarning>{new Date(match.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                </div>
              </Link>
            )
          })
        )}
      </div>
    </div>
  )
}
