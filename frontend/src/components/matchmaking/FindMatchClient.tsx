'use client'

import { useState } from 'react'
import { LobbyList } from '@/components/matchmaking/LobbyList'
import { QuickFilterBar } from '@/components/matchmaking/QuickFilterBar'
import { useRouter } from 'next/navigation'
import { Filter, Zap } from 'lucide-react'
import { GAMES } from '@/lib/constants/games'

// We need to import the old wizard page content dynamically or just navigate to a sub-route
// For simplicity in this refactor, "More Filters" will toggle the "Advanced Mode" which is the old wizard UI.
// But to keep code clean, I'll just use a state toggle here or redirect.
// Decision: Redirect to /matchmaking/find/wizard if we want to separate, OR just overlay.
// Let's keep it simple: "More Filters" just shows the dropdowns we had before.

export default function FindMatchPage({ recommendedLobbies }: { recommendedLobbies: any[] }) {
  const [filterGame, setFilterGame] = useState<string | null>(null)
  const [showWizard, setShowWizard] = useState(false)
  
  // Client-side filtering of recommended list for speed (or fetch all if "All Games")
  // NOTE: In a real app, selecting a filter would trigger a Server Action to fetch NEW results.
  // For this MVP, we will just filter the "recommended" list if it's large enough, or show empty if not.
  // Actually, T013 says "Integrate QuickFilterBar to filter the list client-side (or server re-fetch)".
  // Let's do client-side filtering of the passed props first.
  
  const displayedLobbies = recommendedLobbies.filter(l => 
    filterGame ? l.game_id === filterGame : true
  )

  if (showWizard) {
    // Return the old Wizard UI (Simplified import or copy-paste for now to avoid complex refactor of the old file)
    return <WizardView onCancel={() => setShowWizard(false)} /> 
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Find a Match</h1>
          <p className="text-gray-400">Join active lobbies matching your profile.</p>
        </div>
        <button 
          onClick={() => setShowWizard(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg border border-gray-700 transition-colors"
        >
          <Filter size={18} />
          More Filters
        </button>
      </div>

      {/* Quick Filters */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-400">
          <Zap size={16} className="text-yellow-500" />
          <span>Quick Filter</span>
        </div>
        <QuickFilterBar selected={filterGame} onSelect={setFilterGame} />
      </div>

      {/* Results */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">
          {filterGame ? `Results for ${GAMES.find(g => g.id === filterGame)?.label}` : 'Recommended for You'}
        </h2>
        <LobbyList lobbies={displayedLobbies} />
        
        {displayedLobbies.length === 0 && (
          <div className="text-center py-12 bg-gray-800/50 rounded-xl border border-gray-700 border-dashed">
            <p className="text-gray-400">No lobbies found.</p>
          </div>
        )}
      </div>
    </div>
  )
}

// --- Wizard View (The old FindMatchPage content, simplified for embedding) ---
// In a real production app, this would be a separate component file.
import { useState as useWizardState } from 'react'
import { getLobbies } from '@/app/(protected)/lobbies/fetchers'
import { ChevronRight, ChevronLeft, Monitor, Smartphone } from 'lucide-react'

function WizardView({ onCancel }: { onCancel: () => void }) {
  const [step, setStep] = useWizardState(1)
  const [device, setDevice] = useWizardState<'PC' | 'Mobile' | null>(null)
  const [selectedGameId, setSelectedGameId] = useWizardState<string | null>(null)
  const [lobbies, setLobbies] = useWizardState<any[]>([])
  const [isSearching, setIsSearching] = useWizardState(false)

  const handleSearch = async () => {
    setIsSearching(true)
    try {
      const results = await getLobbies({ game_id: selectedGameId! })
      setLobbies(results)
      setStep(4) 
    } finally {
      setIsSearching(false)
    }
  }

  const selectedGame = GAMES.find(g => g.id === selectedGameId)

  return (
    <div className="p-8">
      <button onClick={onCancel} className="mb-6 text-gray-400 hover:text-white flex items-center gap-2">
        <ChevronLeft size={20} /> Back to Quick Find
      </button>
      
      {/* Existing Wizard JSX Logic... */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-8 min-h-[400px]">
         {/* Re-implementing the steps here briefly for continuity */}
         {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white text-center">Select Platform</h2>
              <div className="grid grid-cols-2 gap-6 max-w-2xl mx-auto">
                <button onClick={() => { setDevice('PC'); setStep(2) }} className="p-8 bg-gray-700/50 rounded-xl border-2 border-transparent hover:border-primary-500 text-white font-bold">PC</button>
                <button onClick={() => { setDevice('Mobile'); setStep(2) }} className="p-8 bg-gray-700/50 rounded-xl border-2 border-transparent hover:border-primary-500 text-white font-bold">Mobile</button>
              </div>
            </div>
         )}
         {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white text-center">Select Game</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {GAMES.filter(g => g.category === device).map(game => (
                  <button key={game.id} onClick={() => { setSelectedGameId(game.id); setStep(3) }} className="p-4 bg-gray-700/50 rounded-lg text-white hover:bg-gray-600">{game.label}</button>
                ))}
              </div>
            </div>
         )}
         {step === 3 && selectedGame && (
            <div className="space-y-6">
               <h2 className="text-2xl font-bold text-white text-center">Filter Preferences</h2>
               
               <div className="max-w-xl mx-auto space-y-4">
                 {selectedGame.fields.map(field => (
                    <div key={field.name}>
                      <label className="block text-sm font-medium text-gray-300 mb-1">{field.label}</label>
                      {field.type === 'select' ? (
                        <select 
                          className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
                          // In a real app, bind to state here. For MVP find, we just show UI.
                        >
                          <option value="">Any</option>
                          {field.options?.map((opt: string) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : field.type === 'multiselect' ? (
                        <select 
                          multiple
                          className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white h-24"
                        >
                          {field.options?.map((opt: string) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : (
                        <input type={field.type === 'number' ? 'number' : 'text'} className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white" />
                      )}
                    </div>
                 ))}
               </div>

               <div className="text-center pt-4">
                 <button onClick={handleSearch} className="bg-primary-600 hover:bg-primary-700 px-8 py-3 rounded text-white font-bold transition-colors">{isSearching ? 'Searching...' : 'Find Matches'}</button>
               </div>
            </div>
         )}
         {step === 4 && (
            <div>
               <h2 className="text-2xl font-bold text-white mb-4">Results</h2>
               <LobbyList lobbies={lobbies} />
            </div>
         )}
      </div>
    </div>
  )
}
