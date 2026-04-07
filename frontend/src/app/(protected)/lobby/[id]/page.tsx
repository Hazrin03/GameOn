import { getLobby } from '@/app/(protected)/lobbies/fetchers'
import { LobbyChat } from '@/components/matchmaking/LobbyChat'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { kickMember, leaveLobby, updateLobbyStatus } from '@/app/(protected)/lobbies/actions'
import { LogOut, XCircle, Play, ArrowLeft } from 'lucide-react'
import { RealtimeLobbyWrapper } from '@/components/matchmaking/RealtimeLobbyWrapper'
import { PostGameModal } from '@/components/matchmaking/post-game/PostGameModal'
import { LobbyMemberRow } from '@/components/matchmaking/LobbyMemberRow'
import { LobbyControls } from '@/components/matchmaking/LobbyControls'
import Link from 'next/link'

export default async function LobbyPage({ params }: { params: { id: string } }) {
  const lobby = await getLobby(params.id)
  if (!lobby) return notFound()

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  const isHost = lobby.host_id === user?.id
  const members = lobby.lobby_members as any[]

  // Check if user has already rated in this closed lobby
  let hasRated = false
  if (lobby.status === 'closed' && user) {
    const { count } = await supabase
      .from('match_ratings')
      .select('*', { count: 'exact', head: true })
      .eq('lobby_id', lobby.id)
      .eq('rater_id', user.id)
    
    hasRated = (count || 0) > 0
  }

  // Fetch friendship statuses for all members relative to current user
  let friendships: any[] = []
  if (user) {
    const { data } = await supabase
      .from('friendships')
      .select('user_id_1, user_id_2, status')
      .or(`user_id_1.eq.${user.id},user_id_2.eq.${user.id}`)
    friendships = data || []
  }

  const getFriendStatus = (targetId: string) => {
    if (!user) return 'none'
    if (targetId === user.id) return 'self'
    
    const rel = friendships.find(f => 
      (f.user_id_1 === user.id && f.user_id_2 === targetId) ||
      (f.user_id_1 === targetId && f.user_id_2 === user.id)
    )

    if (!rel) return 'none'
    if (rel.status === 'accepted') return 'friend'
    if (rel.status === 'blocked') return 'blocked'
    if (rel.status === 'pending') {
      return rel.user_id_1 === user.id ? 'pending_sent' : 'pending_received'
    }
    return 'none'
  }

  return (
    <RealtimeLobbyWrapper lobbyId={lobby.id}>
      {lobby.status === 'closed' && user && !hasRated && (
        <PostGameModal 
          lobbyId={lobby.id} 
          currentUserId={user.id} 
          members={members} 
        />
      )}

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
                  <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                    lobby.status === 'open' ? 'bg-green-900/50 text-green-400' :
                    lobby.status === 'closed' ? 'bg-red-900/50 text-red-400' :
                    'bg-blue-900/50 text-blue-400'
                  }`}>
                    {lobby.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
              
              <div className="flex gap-2">
                {isHost && (lobby.status === 'open' || lobby.status === 'in_game') ? (
                  <LobbyControls lobbyId={lobby.id} status={lobby.status} />
                ) : !isHost && lobby.status === 'open' ? (
                  <form action={async () => {
                    'use server'
                    await leaveLobby(lobby.id)
                  }}>
                    <button className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 flex items-center gap-2">
                      <LogOut size={16} /> Leave
                    </button>
                  </form>
                ) : null}
              </div>
            </div>

            {/* Members List */}
            <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
              <div className="p-4 border-b border-gray-700">
                <h2 className="font-semibold text-white">Squad Members</h2>
              </div>
              <div className="divide-y divide-gray-700">
                {members.map((member: any) => (
                  <LobbyMemberRow 
                    key={member.id}
                    member={member}
                    currentUserId={user?.id || ''}
                    isHost={!!isHost}
                    lobbyId={lobby.id}
                    lobbyStatus={lobby.status}
                    initialFriendStatus={getFriendStatus(member.user_id)}
                    isOnline={true} // Mocked status as requested
                  />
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
            <LobbyChat lobbyId={lobby.id} />
          </div>
        </div>
      </div>
    </RealtimeLobbyWrapper>
  )
}
