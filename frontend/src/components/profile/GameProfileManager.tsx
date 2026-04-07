'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { GameIdentity } from '@/types/auth'
import { addGameIdentity, removeGameIdentity } from '@/app/(protected)/profile/actions'
import { GAMES } from '@/lib/constants/games'
import { Trash2, Plus, Gamepad2, ChevronDown, ChevronUp } from 'lucide-react'

interface GameProfileManagerProps {
  identities: GameIdentity[]
  isReadOnly?: boolean
}

export function GameProfileManager({ identities, isReadOnly = false }: GameProfileManagerProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [selectedGameId, setSelectedGameId] = useState<string>('')
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm()

  // Get configuration for selected game
  const selectedGameConfig = GAMES.find(g => g.id === selectedGameId)

  const handleAdd = async (data: any) => {
    if (isReadOnly) return
    setServerError(null)
    if (!selectedGameId) {
      setServerError('Please select a game')
      return
    }

    // Construct the payload
    // Separate 'handle' from metadata fields
    const { handle, ...metadata } = data
    
    const payload = {
      platform: selectedGameId, // using platform column to store game_slug
      handle,
      metadata
    }

    try {
      const result = await addGameIdentity(payload)
      if (result.error) {
        setServerError(result.error)
      } else {
        setIsAdding(false)
        setSelectedGameId('')
        reset()
      }
    } catch (e) {
      setServerError('Failed to add game profile')
    }
  }

  const handleRemove = async (id: string) => {
    if (isReadOnly) return
    if (!confirm('Are you sure you want to remove this game profile?')) return
    try {
      await removeGameIdentity(id)
    } catch (e) {
      alert('Failed to remove profile')
    }
  }

  // Helper to render metadata fields
  const renderField = (field: any) => {
    switch (field.type) {
      case 'select':
        return (
          <select
            {...register(field.name, { required: true })}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:ring-1 focus:ring-primary-500"
          >
            <option value="">Select {field.label}</option>
            {field.options.map((opt: string) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        )
      case 'multiselect':
        // Simple multiselect implementation using native select multiple
        // A custom UI component would be better for UX, but keeping it simple for now.
        return (
          <div className="space-y-2">
             <p className="text-sm text-gray-400">Select {field.label} (Ctrl+Click for multiple)</p>
             <select
              multiple
              {...register(field.name, { required: true })}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:ring-1 focus:ring-primary-500 h-24"
            >
              {field.options.map((opt: string) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        )
      case 'number':
        return (
          <input
            type="number"
            min={field.min}
            max={field.max}
            {...register(field.name, { required: true, valueAsNumber: true })}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:ring-1 focus:ring-primary-500"
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-white">Game Profiles</h3>
        {!isReadOnly && (
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="p-1 text-gray-400 hover:text-white transition-colors"
          >
            <Plus size={20} />
          </button>
        )}
      </div>

      {/* Existing Profiles List */}
      <div className="space-y-4 mb-6">
        {identities.length === 0 && !isAdding && (
          <p className="text-sm text-gray-500 text-center py-2">No game profiles added yet.</p>
        )}
        
        {identities.map(id => {
          const gameConfig = GAMES.find(g => g.id === id.platform)
          return (
            <div key={id.id} className="p-4 bg-gray-700/50 rounded-md group border border-gray-700 hover:border-gray-600 transition-all">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3 mb-2">
                  <Gamepad2 size={20} className="text-primary-400" />
                  <div>
                    <p className="text-md font-bold text-white">{gameConfig?.label || id.platform}</p>
                    <p className="text-sm text-gray-400">{id.handle}</p>
                  </div>
                </div>
                {!isReadOnly && (
                  <button
                    onClick={() => handleRemove(id.id)}
                    className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                    title="Remove"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
              
              {/* Metadata Display */}
              {id.metadata && (
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                  {Object.entries(id.metadata).map(([key, value]) => {
                     // Find label from config
                     const fieldConfig = gameConfig?.fields.find(f => f.name === key)
                     const label = fieldConfig?.label || key
                     const displayValue = Array.isArray(value) ? value.join(', ') : value
                     return (
                       <div key={key} className="bg-gray-800/50 px-2 py-1 rounded">
                         <span className="text-gray-500 mr-1">{label}:</span>
                         <span className="text-gray-300">{displayValue}</span>
                       </div>
                     )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Add Form */}
      {isAdding && (
        <form onSubmit={handleSubmit(handleAdd)} className="space-y-4 p-4 bg-gray-700/30 rounded-md border border-gray-700 animate-in fade-in slide-in-from-top-2">
          <h4 className="text-sm font-bold text-white mb-2">Add New Profile</h4>
          
          {serverError && (
            <p className="text-xs text-red-400">{serverError}</p>
          )}
          
          {/* Game Selection */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1">Select Game</label>
            <select
              value={selectedGameId}
              onChange={(e) => {
                setSelectedGameId(e.target.value)
                reset() // Clear form when switching games
              }}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:ring-1 focus:ring-primary-500"
            >
              <option value="">-- Choose a Game --</option>
              <optgroup label="PC Games">
                {GAMES.filter(g => g.category === 'PC').map(g => (
                  <option key={g.id} value={g.id}>{g.label}</option>
                ))}
              </optgroup>
              <optgroup label="Mobile Games">
                {GAMES.filter(g => g.category === 'Mobile').map(g => (
                  <option key={g.id} value={g.id}>{g.label}</option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Dynamic Fields */}
          {selectedGameConfig && (
            <>
              {/* Always show In-Game Name */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">In-Game Name / ID</label>
                <input
                  {...register('handle', { required: true })}
                  type="text"
                  placeholder="Player#1234"
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:ring-1 focus:ring-primary-500"
                />
                {errors.handle && <span className="text-xs text-red-400">Required</span>}
              </div>

              {/* Specific Fields */}
              {selectedGameConfig.fields.map(field => (
                <div key={field.name}>
                  <label className="block text-xs font-medium text-gray-400 mb-1">{field.label}</label>
                  {renderField(field)}
                  {errors[field.name] && <span className="text-xs text-red-400">Required</span>}
                </div>
              ))}

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-2 text-xs text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs bg-primary-600 text-white rounded hover:bg-primary-700 disabled:opacity-50 font-semibold"
                >
                  {isSubmitting ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </>
          )}
        </form>
      )}
    </div>
  )
}
