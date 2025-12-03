import { getLobby } from '@/app/(protected)/lobbies/fetchers'
import { LobbyChat } from '@/components/matchmaking/LobbyChat'
import { LobbyMember } from '@/types/matchmaking'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Avatar } from '@/components/ui/Avatar'
import { kickMember, leaveLobby, updateLobbyStatus } from '@/app/(protected)/lobbies/actions'
import { Crown, LogOut, XCircle, Play, ArrowLeft } from 'lucide-react'
import { RealtimeLobbyWrapper } from '@/components/matchmaking/RealtimeLobbyWrapper'
import Link from 'next/link'

export default async function LobbyPage({ params }: { params: { id: string } }) {
  const lobby = await getLobby(params.id)
  if (!lobby) return notFound()

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  const isHost = lobby.host_id === user?.id
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const members = lobby.lobby_members as any[]

  return (
    <RealtimeLobbyWrapper lobbyId={lobby.id}>
      <div className="min-h-screen bg-gray-900 p-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-100px)]">
          
          {/* Left: Details & Members */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Back Link */}
            <div className="mb-2">
              <Link href="/home" className="text-gray-400 hover:text-white flex items-center gap-2 w-fit">
                <ArrowLeft size={20} /> Back to Dashboard
              </Link>
            </div>

            {/* Header */}
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold text-white mb-2">{lobby.title}</h1>
                <p className="text-gray-400 text-sm mb-4">{lobby.description || "No description"}</p>
                <div className="flex gap-2">
                  <span className="px-2 py-1 bg-gray-700 rounded text-xs text-primary-300 uppercase font-bold">{lobby.game_id}</span>
                  <span className="px-2 py-1 bg-gray-700 rounded text-xs text-gray-300">{members.length}/{lobby.max_players} Players</span>
                </div>
              </div>
              
              <div className="flex gap-2">
                {isHost ? (
                  <>
                    <form action={updateLobbyStatus.bind(null, lobby.id, 'closed')}>
                      <button className="p-2 bg-red-900/20 text-red-400 rounded hover:bg-red-900/40" title="Close Lobby">
                        <XCircle size={20} />
                      </button>
                    </form>
                    <button className="px-4 py-2 bg-green-600 text-white rounded font-bold hover:bg-green-700 flex items-center gap-2">
                      <Play size={16} /> Start
                    </button>
                  </>
                ) : (
                  <form action={leaveLobby.bind(null, lobby.id)}>
                    <button className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 flex items-center gap-2">
                      <LogOut size={16} /> Leave
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Members List */}
            <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
              <div className="p-4 border-b border-gray-700">
                <h2 className="font-semibold text-white">Squad Members</h2>
              </div>
              <div className="divide-y divide-gray-700">
                {members.map((member: any) => (
                  <div key={member.id} className="p-4 flex items-center justify-between hover:bg-gray-750 transition-colors">
                    <div className="flex items-center gap-3">
                      <Avatar src={member.user?.avatar_url} alt={member.user?.username} />
                      <div>
                        <p className="text-white font-medium flex items-center gap-2">
                          {member.user?.username}
                          {member.role === 'host' && <Crown size={14} className="text-yellow-500" />}
                        </p>
                        <p className="text-xs text-gray-500">Joined {new Date(member.joined_at).toLocaleTimeString()}</p>
                      </div>
                    </div>
                    
                    {isHost && member.user_id !== user?.id && (
                      <form action={kickMember.bind(null, lobby.id, member.user_id)}>
                        <button className="text-xs text-red-400 hover:text-red-300 border border-red-900/50 px-2 py-1 rounded hover:bg-red-900/20">
                          Kick
                        </button>
                      </form>
                    )}
                  </div>
                ))}
                {Array.from({ length: Math.max(0, lobby.max_players - members.length) }).map((_, i) => (
                  <div key={`empty-${i}`} className="p-4 flex items-center gap-3 opacity-50">
                    <div className="w-10 h-10 rounded-full bg-gray-700 border-2 border-dashed border-gray-600"></div>
                    <p className="text-gray-500 text-sm italic">Empty Slot</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Chat */}
          <div className="h-full">
            <LobbyChat />
          </div>
        </div>
      </div>
    </RealtimeLobbyWrapper>
  )
}
