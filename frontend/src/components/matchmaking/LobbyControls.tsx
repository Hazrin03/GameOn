'use client'

import { useState } from 'react'
import { Play, XCircle } from 'lucide-react'
import { updateLobbyStatus } from '@/app/(protected)/lobbies/actions'
import { StartGameOverlay } from './StartGameOverlay'

interface LobbyControlsProps {
  lobbyId: string
  status: 'open' | 'full' | 'in_game' | 'closed'
}

export function LobbyControls({ lobbyId, status }: LobbyControlsProps) {
  const [isStarting, setIsStarting] = useState(false)
  const [isClosing, setIsClosing] = useState(false)

  const handleStart = async () => {
    setIsStarting(true)
  }

  const onOverlayComplete = async () => {
    try {
      await updateLobbyStatus(lobbyId, 'in_game')
    } catch (error) {
      console.error("Failed to start game:", error)
    } finally {
      setIsStarting(false)
    }
  }

  const handleClose = async () => {
      setIsClosing(true)
      try {
        await updateLobbyStatus(lobbyId, 'closed')
      } catch (error) {
        console.error("Failed to close lobby:", error)
      } finally {
        setIsClosing(false)
      }
  }

  return (
    <>
      <StartGameOverlay isVisible={isStarting} onComplete={onOverlayComplete} />
      
      <div className="flex gap-2">
        <button 
          onClick={handleClose}
          disabled={isStarting || isClosing}
          className="px-4 py-2 bg-red-900/20 text-red-400 rounded hover:bg-red-900/40 flex items-center gap-2 font-medium disabled:opacity-50 transition-colors"
          title="Close Lobby"
        >
          <XCircle size={16} />
          <span>Close</span>
        </button>

        {status !== 'in_game' && (
          <button 
            onClick={handleStart}
            disabled={isStarting || isClosing}
            className="px-4 py-2 bg-green-600 text-white rounded font-bold hover:bg-green-700 flex items-center gap-2 disabled:opacity-50 transition-colors shadow-lg hover:shadow-green-900/20"
          >
            <Play size={16} /> 
            <span>Start</span>
          </button>
        )}
      </div>
    </>
  )
}
