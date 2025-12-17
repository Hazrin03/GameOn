'use client'

import { useState, useEffect } from 'react'
import { Gift, CheckCircle, Circle, Trophy } from 'lucide-react'
import { claimMissionReward } from '@/app/(protected)/home/actions'
import { useRouter } from 'next/navigation'

interface Mission {
  id: string
  label: string
  xp: number
  target: number
  current: number
  type: 'daily' | 'weekly'
}

interface DailyMissionsProps {
  stats: {
    dailyGames: number
    weeklyGames: number
  }
}

export function DailyMissions({ stats }: DailyMissionsProps) {
  const router = useRouter()
  const [claimed, setClaimed] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState<string | null>(null)

  // Load claimed state from localStorage on mount
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]
    const key = `gameon_claimed_missions_${today}`
    const saved = localStorage.getItem(key)
    if (saved) {
      setClaimed(JSON.parse(saved))
    }
  }, [])

  const missions: Mission[] = [
    {
      id: 'daily_1',
      label: 'Play 1 Match Today',
      xp: 10,
      target: 1,
      current: stats.dailyGames,
      type: 'daily'
    },
    {
      id: 'daily_2',
      label: 'Play 3 Matches Today',
      xp: 25,
      target: 3,
      current: stats.dailyGames,
      type: 'daily'
    },
    {
      id: 'weekly_1',
      label: 'Play 5 Matches This Week',
      xp: 50,
      target: 5,
      current: stats.weeklyGames,
      type: 'weekly'
    },
    {
      id: 'weekly_2',
      label: 'Play 10 Matches This Week',
      xp: 150,
      target: 10,
      current: stats.weeklyGames,
      type: 'weekly'
    }
  ]

  const handleClaim = async (mission: Mission) => {
    setLoading(mission.id)
    try {
      const res = await claimMissionReward(mission.xp)
      if (res.success) {
        // Update local state
        const newClaimed = { ...claimed, [mission.id]: true }
        setClaimed(newClaimed)
        
        // Persist to localStorage
        const today = new Date().toISOString().split('T')[0]
        const key = `gameon_claimed_missions_${today}`
        localStorage.setItem(key, JSON.stringify(newClaimed))

        // Refresh router to update Sidebar XP
        router.refresh()
      } else {
        alert(`Failed to claim: ${res.error || "Unknown error"}`)
      }
    } catch (error) {
      console.error(error)
      alert("An error occurred.")
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-gray-700 flex justify-between items-center">
        <h3 className="font-bold text-white flex items-center gap-2">
          <Trophy size={18} className="text-yellow-500" />
          Missions
        </h3>
        <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded-full">
          Refreshes in 12h
        </span>
      </div>
      
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        {['daily', 'weekly'].map((type) => (
          <div key={type} className="space-y-2">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              {type} Missions
            </h4>
            {missions.filter(m => m.type === type).map((mission) => {
              const isCompleted = mission.current >= mission.target
              const isClaimed = claimed[mission.id]
              const progress = Math.min(100, (mission.current / mission.target) * 100)

              return (
                <div key={mission.id} className="bg-gray-700/30 rounded-lg p-3 border border-gray-700">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-sm font-medium text-white">{mission.label}</p>
                      <p className="text-xs text-primary-400 font-bold">{mission.xp} XP</p>
                    </div>
                    {isClaimed ? (
                      <span className="text-green-500 flex items-center gap-1 text-xs font-bold">
                        <CheckCircle size={14} /> Claimed
                      </span>
                    ) : isCompleted ? (
                      <button 
                        onClick={() => handleClaim(mission)}
                        disabled={!!loading}
                        className="px-3 py-1 bg-yellow-500 hover:bg-yellow-400 text-black text-xs font-bold rounded animate-pulse"
                      >
                        {loading === mission.id ? '...' : 'Claim'}
                      </button>
                    ) : (
                      <span className="text-gray-500 text-xs">
                        {mission.current}/{mission.target}
                      </span>
                    )}
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="w-full bg-gray-700 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${isCompleted ? 'bg-green-500' : 'bg-primary-500'}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
