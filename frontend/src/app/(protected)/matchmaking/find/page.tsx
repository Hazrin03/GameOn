'use client'

import { useState } from 'react'
import { GAMES } from '@/lib/constants/games'
import { LobbyList } from '@/components/matchmaking/LobbyList'
import { getLobbies } from '@/app/(protected)/lobbies/fetchers'
import Link from 'next/link'
import { ChevronRight, ChevronLeft, Monitor, Smartphone, Check } from 'lucide-react'

export default function FindMatchPage() {
  const [step, setStep] = useState(1)
  const [device, setDevice] = useState<'PC' | 'Mobile' | null>(null)
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null)
  const [criteria, setCriteria] = useState<any>({})
  const [lobbies, setLobbies] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)

  // Helper to fetch lobbies
  const handleSearch = async () => {
    setIsSearching(true)
    try {
      const results = await getLobbies({ game_id: selectedGameId! })
      
      const filtered = results.filter((lobby: any) => {
        if (criteria.rank && lobby.requirements.rank_min !== criteria.rank) {
           // Simple match for now
        }
        return true
      })
      
      setLobbies(filtered)
      setStep(4) 
    } finally {
      setIsSearching(false)
    }
  }

  const selectedGame = GAMES.find(g => g.id === selectedGameId)

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <Link href="/home" className="text-gray-400 hover:text-white flex items-center gap-2 w-fit">
            <ChevronLeft size={20} /> Back to Dashboard
          </Link>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-sm font-medium text-gray-400 mb-2">
            <span className={step >= 1 ? 'text-primary-400' : ''}>Device</span>
            <span className={step >= 2 ? 'text-primary-400' : ''}>Game</span>
            <span className={step >= 3 ? 'text-primary-400' : ''}>Criteria</span>
            <span className={step >= 4 ? 'text-primary-400' : ''}>Results</span>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-primary-600 transition-all duration-300" style={{ width: `${(step / 4) * 100}%` }}></div>
          </div>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-8 min-h-[400px]">
          
          {/* Step 1: Device */}
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <h2 className="text-2xl font-bold text-white text-center">Select Your Platform</h2>
              <div className="grid grid-cols-2 gap-6 max-w-2xl mx-auto">
                <button 
                  type="button"
                  onClick={() => { setDevice('PC'); setStep(2) }}
                  className="p-8 bg-gray-700/50 rounded-xl border-2 border-transparent hover:border-primary-500 hover:bg-gray-700 transition-all flex flex-col items-center"
                >
                  <Monitor size={64} className="mb-4 text-gray-300" />
                  <span className="text-xl font-bold text-white">PC</span>
                </button>
                <button 
                  type="button"
                  onClick={() => { setDevice('Mobile'); setStep(2) }}
                  className="p-8 bg-gray-700/50 rounded-xl border-2 border-transparent hover:border-primary-500 hover:bg-gray-700 transition-all flex flex-col items-center"
                >
                  <Smartphone size={64} className="mb-4 text-gray-300" />
                  <span className="text-xl font-bold text-white">Mobile</span>
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Game */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <h2 className="text-2xl font-bold text-white text-center">Select Game</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {GAMES.filter(g => g.category === device).map(game => (
                  <button 
                    key={game.id}
                    onClick={() => { setSelectedGameId(game.id); setStep(3) }}
                    className="p-4 bg-gray-700/50 rounded-lg border border-gray-600 hover:border-primary-500 hover:bg-gray-700 text-left transition-all"
                  >
                    <span className="text-lg font-semibold text-white">{game.label}</span>
                  </button>
                ))}
              </div>
              <button onClick={() => setStep(1)} className="text-gray-400 hover:text-white flex items-center gap-2 mt-4">
                <ChevronLeft size={16} /> Back
              </button>
            </div>
          )}

          {/* Step 3: Criteria */}
          {step === 3 && selectedGame && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <h2 className="text-2xl font-bold text-white text-center">Filter Preferences</h2>
              <div className="max-w-2xl mx-auto space-y-4">
                {selectedGame.fields.map(field => (
                  <div key={field.name}>
                    <label className="block text-sm font-medium text-gray-300 mb-1">{field.label}</label>
                    {field.type === 'select' && (
                      <select 
                        onChange={(e) => setCriteria({ ...criteria, [field.name]: e.target.value })}
                        className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
                      >
                        <option value="">Any</option>
                        {field.options?.map((opt: string) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    )}
                    {/* Simplified other inputs for MVP */}
                  </div>
                ))}
              </div>
              
              <div className="flex justify-between pt-6">
                <button onClick={() => setStep(2)} className="text-gray-400 hover:text-white flex items-center gap-2">
                  <ChevronLeft size={16} /> Back
                </button>
                <button 
                  onClick={handleSearch}
                  disabled={isSearching}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2"
                >
                  {isSearching ? 'Searching...' : 'Find Matches'} <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Results */}
          {step === 4 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white">Found Lobbies</h2>
                <button onClick={() => setStep(3)} className="text-sm text-primary-400 hover:text-primary-300">
                  Modify Filters
                </button>
              </div>
              
              <LobbyList lobbies={lobbies} />
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
