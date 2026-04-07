'use client'

import { useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { gameIdentityBaseSchema, type GameIdentityFormData } from '@/lib/validations/profile'
import { GameIdentity } from '@/types/auth'
import { addGameIdentity, removeGameIdentity } from '@/app/(protected)/profile/actions'
import { Trash2, Plus, Gamepad2 } from 'lucide-react'
import { z } from 'zod'

interface GameIdentityListProps {
  identities: GameIdentity[]
}

type FormValues = z.infer<typeof gameIdentityBaseSchema>

const PLATFORMS = ['Steam', 'Riot Games', 'Discord', 'Xbox', 'PlayStation', 'Battle.net', 'Epic Games']

export function GameIdentityList({ identities }: GameIdentityListProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(gameIdentityBaseSchema),
  })

  const handleAdd = async (data: FormValues) => {
    setServerError(null)
    try {
      const result = await addGameIdentity({ ...data, metadata: {} })
      if (result.error) {
        setServerError(result.error)
      } else {
        setIsAdding(false)
        reset()
      }
    } catch (e) {
      setServerError('Failed to add identity')
    }
  }

  const handleRemove = async (id: string) => {
    if (!confirm('Are you sure you want to remove this linked account?')) return
    try {
      await removeGameIdentity(id)
    } catch (e) {
      alert('Failed to remove identity')
    }
  }

  return (
    <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-white">Linked Accounts</h3>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="p-1 text-gray-400 hover:text-white transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>

      {/* List */}
      <div className="space-y-3 mb-6">
        {identities.length === 0 && !isAdding && (
          <p className="text-sm text-gray-500 text-center py-2">No accounts linked yet.</p>
        )}
        
        {identities.map(id => (
          <div key={id.id} className="flex items-center justify-between p-3 bg-gray-700/50 rounded-md group">
            <div className="flex items-center space-x-3">
              <Gamepad2 size={18} className="text-primary-400" />
              <div>
                <p className="text-sm font-medium text-white">{id.platform}</p>
                <p className="text-xs text-gray-400">{id.handle}</p>
              </div>
            </div>
            <button
              onClick={() => handleRemove(id.id)}
              className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
              title="Remove"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Add Form */}
      {isAdding && (
        <form onSubmit={handleSubmit(handleAdd)} className="space-y-3 p-4 bg-gray-700/30 rounded-md border border-gray-700">
          {serverError && (
            <p className="text-xs text-red-400">{serverError}</p>
          )}
          
          <div>
            <select
              {...register('platform')}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:ring-1 focus:ring-primary-500"
            >
              <option value="">Select Platform</option>
              {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            {errors.platform && <p className="text-xs text-red-400 mt-1">{errors.platform.message}</p>}
          </div>

          <div>
            <input
              {...register('handle')}
              type="text"
              placeholder="Username / ID / Tag"
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:ring-1 focus:ring-primary-500"
            />
            {errors.handle && <p className="text-xs text-red-400 mt-1">{errors.handle.message}</p>}
          </div>

          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-3 py-1 text-xs text-gray-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-3 py-1 text-xs bg-primary-600 text-white rounded hover:bg-primary-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Linking...' : 'Link Account'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
