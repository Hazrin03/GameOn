'use client'

import { useRealtimeSubscription } from '@/lib/hooks/useRealtime'
import { useRouter } from 'next/navigation'

export function RealtimeLobbyWrapper({ lobbyId, children }: { lobbyId: string, children: React.ReactNode }) {
  const router = useRouter()

  // Listen for MEMBER changes (joins/leaves)
  useRealtimeSubscription(
    'lobby_members',
    'lobby_id',
    lobbyId,
    () => {
      console.log('Realtime: Member list updated')
      router.refresh()
    }
  )

  // Listen for LOBBY changes (status updates like 'closed' or 'in_game')
  useRealtimeSubscription(
    'lobbies',
    'id',
    lobbyId,
    () => {
      console.log('Realtime: Lobby status updated')
      router.refresh()
    }
  )

  return <>{children}</>
}
