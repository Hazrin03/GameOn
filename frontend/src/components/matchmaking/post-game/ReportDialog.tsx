'use client'

import { useState } from 'react'
import { submitReport } from '@/app/(protected)/lobbies/rating-actions'
import { AlertTriangle, X } from 'lucide-react'

interface ReportDialogProps {
  lobbyId: string
  reportedUser: {
    id: string
    username: string
  }
  onClose: () => void
}

const REASONS = [
  'Toxic Behavior / Harassment',
  'AFK / Non-Participation',
  'Intentional Feeding / Throwing',
  'Cheating / Hacking',
  'Other'
]

export function ReportDialog({ lobbyId, reportedUser, onClose }: ReportDialogProps) {
  const [reason, setReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reason) return

    setIsSubmitting(true)
    setError(null)

    const result = await submitReport({
      lobby_id: lobbyId,
      reported_id: reportedUser.id,
      reason
    })

    if (result.error) {
      setError(result.error)
      setIsSubmitting(false)
    } else {
      onClose() // Success
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4">
      <div className="bg-gray-800 border border-red-900/50 rounded-xl w-full max-w-md shadow-2xl p-6 relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-white"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 text-red-500 mb-6">
          <AlertTriangle size={24} />
          <h2 className="text-xl font-bold text-white">Report {reportedUser.username}</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Reason for report</label>
            <select 
              value={reason} 
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-red-500 outline-none"
              required
            >
              <option value="">Select a reason...</option>
              {REASONS.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          {error && (
            <div className="p-3 bg-red-900/20 text-red-400 text-sm rounded-lg border border-red-900/50">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-700/50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-400 hover:text-white font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !reason}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
