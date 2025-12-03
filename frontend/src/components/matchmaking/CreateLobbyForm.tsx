'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createLobbySchema, type CreateLobbyFormData } from '@/lib/validations/matchmaking'
import { GAMES } from '@/lib/constants/games'
import { createLobby } from '@/app/(protected)/lobbies/actions'
import { useState } from 'react'

export function CreateLobbyForm() {
  const [serverError, setServerError] = useState<string | null>(null)
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<CreateLobbyFormData>({
    resolver: zodResolver(createLobbySchema),
    defaultValues: {
      max_players: 5
    }
  })

  const selectedGameId = watch('game_id')
  const selectedGame = GAMES.find(g => g.id === selectedGameId)

  const onSubmit = async (data: CreateLobbyFormData) => {
    const result = await createLobby(data)
    if (result?.error) setServerError(result.error)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 bg-gray-800 p-6 rounded-lg border border-gray-700">
      <h2 className="text-xl font-bold text-white">Create a Squad</h2>
      
      {serverError && (
        <div className="p-3 bg-red-500/10 text-red-400 text-sm rounded">{serverError}</div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">Game</label>
        <select 
          {...register('game_id')}
          className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
        >
          <option value="">Select Game</option>
          {GAMES.map(g => <option key={g.id} value={g.id}>{g.label}</option>)}
        </select>
        {errors.game_id && <p className="text-xs text-red-400">{errors.game_id.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">Lobby Title</label>
        <input 
          {...register('title')}
          placeholder="e.g. Gold Rank Push to Plat"
          className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
        />
        {errors.title && <p className="text-xs text-red-400">{errors.title.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">Description (Optional)</label>
        <textarea 
          {...register('description')}
          className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white h-20 resize-none"
        />
      </div>

      <div className="flex gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-300 mb-1">Max Players</label>
          <input 
            type="number"
            {...register('max_players')}
            className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
          />
          {errors.max_players && <p className="text-xs text-red-400">{errors.max_players.message}</p>}
        </div>
        <div className="flex-1 pt-8">
           <label className="flex items-center space-x-2 cursor-pointer">
             <input type="checkbox" {...register('requirements.mic_required')} className="rounded bg-gray-700 border-gray-600 text-primary-600"/>
             <span className="text-sm text-gray-300">Mic Required</span>
           </label>
        </div>
      </div>

      {/* Dynamic Requirements based on Game */}
      {selectedGame && (
        <div className="p-4 bg-gray-700/30 rounded border border-gray-700">
          <h3 className="text-sm font-semibold text-gray-400 mb-3">Requirements</h3>
          <div className="grid grid-cols-2 gap-4">
             {/* Rank Min */}
             <div>
               <label className="text-xs text-gray-500">Min Rank</label>
               <select {...register('requirements.rank_min')} className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm text-white mt-1">
                 <option value="">Any</option>
                 {selectedGame.fields.find(f => f.name === 'rank')?.options?.map((opt: string) => (
                   <option key={opt} value={opt}>{opt}</option>
                 ))}
               </select>
             </div>
          </div>
        </div>
      )}

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 rounded disabled:opacity-50"
      >
        {isSubmitting ? 'Creating...' : 'Create Lobby'}
      </button>
    </form>
  )
}
