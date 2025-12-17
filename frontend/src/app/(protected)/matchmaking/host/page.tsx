'use client'

import { useState } from 'react'
import { GAMES } from '@/lib/constants/games'
import { createLobby } from '@/app/(protected)/lobbies/actions'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight, ChevronLeft, Monitor, Smartphone } from 'lucide-react'

export default function HostLobbyPage() {
  const [step, setStep] = useState(1)
  const [device, setDevice] = useState<'PC' | 'Mobile' | null>(null)
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null)
  const [formData, setFormData] = useState<any>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selectedGame = GAMES.find(g => g.id === selectedGameId)

  const handleCreate = async () => {
    setIsSubmitting(true)
    setError(null)
    
    try {
      const payload = {
        game_id: selectedGameId,
        title: formData.title,
        description: formData.description,
        max_players: 5, // Default
        requirements: {
          // Map dynamic fields to requirements JSONB
          ...formData.criteria
        },
        // scheduled_for: formData.scheduled_for (Future)
      }

      const result = await createLobby(payload as any)
      if (result?.error) {
        setError(result.error)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-3xl mx-auto bg-gray-800 border border-gray-700 rounded-xl p-8">
        <div className="mb-6">
          <Link href="/home" className="text-gray-400 hover:text-white flex items-center gap-2 w-fit">
            <ChevronLeft size={20} /> Back to Dashboard
          </Link>
        </div>
        
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white">Host a Match</h1>
          <p className="text-gray-400">Step {step} of 3</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded">
            {error}
          </div>
        )}

        {/* Step 1: Device */}
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white text-center">Choose Platform</h2>
            <div className="grid grid-cols-2 gap-6">
              <button 
                onClick={() => { setDevice('PC'); setStep(2) }}
                className="p-6 bg-gray-700/50 border border-gray-600 rounded-xl hover:border-green-500 hover:bg-gray-700 transition-all flex flex-col items-center"
              >
                <Monitor size={48} className="mb-3 text-gray-300" />
                <span className="text-lg font-bold text-white">PC</span>
              </button>
              <button 
                onClick={() => { setDevice('Mobile'); setStep(2) }}
                className="p-6 bg-gray-700/50 border border-gray-600 rounded-xl hover:border-green-500 hover:bg-gray-700 transition-all flex flex-col items-center"
              >
                <Smartphone size={48} className="mb-3 text-gray-300" />
                <span className="text-lg font-bold text-white">Mobile</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Game */}
        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white text-center">Select Game</h2>
            <div className="grid grid-cols-2 gap-4">
              {GAMES.filter(g => g.category === device).map(game => (
                <button 
                  key={game.id}
                  onClick={() => { setSelectedGameId(game.id); setStep(3) }}
                  className="p-4 bg-gray-700/50 border border-gray-600 rounded-lg hover:border-green-500 hover:bg-gray-700 text-left transition-all"
                >
                  <span className="font-bold text-white">{game.label}</span>
                </button>
              ))}
            </div>
            <button onClick={() => setStep(1)} className="text-gray-400 hover:text-white flex items-center gap-2">
              <ChevronLeft size={16} /> Back
            </button>
          </div>
        )}

        {/* Step 3: Details & Criteria */}
        {step === 3 && selectedGame && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white text-center">Lobby Details</h2>
            
            {/* Basic Info */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Lobby Title</label>
                <input 
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
                  placeholder="e.g. Ranked Grind"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                <textarea 
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white h-20"
                  placeholder="Optional details..."
                />
              </div>
              
              {/* Schedule Time (New Feature) */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Schedule Time (Optional)</label>
                <input 
                  type="datetime-local"
                  onChange={(e) => setFormData({...formData, scheduled_for: e.target.value})}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
                />
              </div>
            </div>

            {/* Game Specific Criteria */}
            <div className="p-4 bg-gray-700/30 border border-gray-600 rounded-lg">
              <h3 className="text-sm font-bold text-gray-300 mb-3 uppercase tracking-wider">Requirements</h3>
              <div className="space-y-4">
                {selectedGame.fields.map(field => (
                  <div key={field.name}>
                    <label className="block text-xs text-gray-400 mb-1">{field.label}</label>
                    {field.type === 'select' ? (
                      <select 
                        onChange={(e) => setFormData({
                          ...formData, 
                          criteria: { ...formData.criteria || {}, [field.name]: e.target.value }
                        })}
                        className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-white"
                      >
                        <option value="">Any</option>
                        {field.options?.map((opt: string) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : field.type === 'multiselect' ? (
                      <div className="space-y-1">
                        <p className="text-[10px] text-gray-500">Hold Ctrl/Cmd to select multiple</p>
                        <select 
                          multiple
                          onChange={(e) => {
                            const selected = Array.from(e.target.selectedOptions, option => option.value)
                            setFormData({
                              ...formData, 
                              criteria: { ...formData.criteria || {}, [field.name]: selected }
                            })
                          }}
                          className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-white h-24"
                        >
                          {field.options?.map((opt: string) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <input 
                        type={field.type === 'number' ? 'number' : 'text'}
                        onChange={(e) => setFormData({
                          ...formData, 
                          criteria: { ...formData.criteria || {}, [field.name]: e.target.value }
                        })}
                        className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-white"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button onClick={() => setStep(2)} className="text-gray-400 hover:text-white flex items-center gap-2">
                <ChevronLeft size={16} /> Back
              </button>
              <button 
                onClick={handleCreate}
                disabled={isSubmitting}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold"
              >
                {isSubmitting ? 'Creating...' : 'Create Lobby'}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}