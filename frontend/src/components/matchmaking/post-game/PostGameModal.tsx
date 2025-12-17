'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PlayerRatingCard } from './PlayerRatingCard'
import { ReportDialog } from './ReportDialog'
import { submitRatings } from '@/app/(protected)/lobbies/rating-actions'
import { CheckCircle2, AlertCircle } from 'lucide-react'

interface PostGameModalProps {
  lobbyId: string
  currentUserId: string
  members: any[] // Using any for simplicity with complex joined types, strictly typed in usage
}

type RatingState = {
  stars: number
  tags: string[]
}

export function PostGameModal({ lobbyId, currentUserId, members }: PostGameModalProps) {
  const router = useRouter()
  const [ratings, setRatings] = useState<Record<string, RatingState>>({})
  const [reportingUser, setReportingUser] = useState<{id: string, username: string} | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showMirrorWarning, setShowMirrorWarning] = useState(false)

  // Filter out self
  const playersToRate = members.filter(m => m.user_id !== currentUserId)

  if (playersToRate.length === 0) return null

  const handleRate = (userId: string, stars: number) => {
    setRatings(prev => ({
      ...prev,
      [userId]: { ...prev[userId], stars }
    }))
  }

  const handleToggleTag = (userId: string, tag: string) => {
    setRatings(prev => {
      const currentTags = prev[userId]?.tags || []
      const newTags = currentTags.includes(tag)
        ? currentTags.filter(t => t !== tag)
        : [...currentTags, tag]
      
      return {
        ...prev,
        [userId]: { ...prev[userId], tags: newTags }
      }
    })
  }

  const handleSubmit = async () => {
    // Check for low ratings ("The Mirror")
    const hasLowRating = Object.values(ratings).some(r => r.stars < 3)
    if (hasLowRating && !showMirrorWarning) {
      setShowMirrorWarning(true)
      return
    }

    setIsSubmitting(true)

    // Format for server action
    const payload = Object.entries(ratings).map(([userId, data]) => ({
      rated_id: userId,
      stars: data.stars || 0, // Should be validated
      tags: data.tags
    })).filter(r => r.stars > 0) // Only submit actual ratings

    if (payload.length === 0) {
        // If they rated no one, maybe just close? Or force them to rate?
        // Spec says "User cannot dismiss modal until rated". 
        // Let's assume they must rate everyone at least 1 star? 
        // Or at least rate *someone*.
        // For MVP, if they click submit with empty, we treat it as skipping or just close.
        // But let's enforce rating everyone for "Reputation System" value.
        // Actually, enforcing is annoying. Let's allow partials or just proceed.
        // But to meet "Input: 1-5 Stars", let's require it for simplicity of type safety.
        // We'll filter out unrated ones.
    }

    const result = await submitRatings({
      lobby_id: lobbyId,
      ratings: payload
    })

    if (result.success) {
      router.push('/home') // Redirect to home after rating
      router.refresh()
    } else {
      alert(result.error) // Simple error handling
      setIsSubmitting(false)
    }
  }

  const allRated = playersToRate.every(p => (ratings[p.user_id]?.stars || 0) > 0)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-800 bg-gray-900 sticky top-0 z-10">
          <h2 className="text-2xl font-bold text-white text-center">Match Complete!</h2>
          <p className="text-gray-400 text-center mt-1">Rate your squad to update their reputation.</p>
        </div>

        {/* List */}
        <div className="p-6 space-y-4 flex-1">
           {playersToRate.map(member => (
             <PlayerRatingCard
               key={member.user_id}
               member={member}
               rating={ratings[member.user_id]?.stars || 0}
               tags={ratings[member.user_id]?.tags || []}
               onRate={(stars) => handleRate(member.user_id, stars)}
               onToggleTag={(tag) => handleToggleTag(member.user_id, tag)}
               onReport={() => setReportingUser({ id: member.user_id, username: member.user?.username || 'Player' })}
             />
           ))}
        </div>

        {/* Mirror Warning */}
        {showMirrorWarning && (
           <div className="mx-6 p-4 bg-yellow-900/20 border border-yellow-700/50 rounded-lg flex gap-3 items-start animate-in fade-in slide-in-from-bottom-2">
             <AlertCircle className="text-yellow-500 shrink-0" />
             <div>
               <p className="text-yellow-200 font-medium">Low Ratings Detected</p>
               <p className="text-sm text-yellow-400/80">Remember, constructive feedback helps everyone improve. Are you sure about these ratings?</p>
             </div>
           </div>
        )}

        {/* Footer */}
        <div className="p-6 border-t border-gray-800 bg-gray-900 sticky bottom-0 z-10 flex flex-col gap-3">
          <button
            onClick={handleSubmit}
            disabled={!allRated || isSubmitting}
            className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all
              ${allRated 
                ? 'bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-900/20' 
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
              }`}
          >
            {isSubmitting ? 'Submitting...' : showMirrorWarning ? 'Yes, Submit Ratings' : 'Submit Feedback'}
            {!isSubmitting && <CheckCircle2 size={20} />}
          </button>
          {!allRated && (
             <p className="text-center text-xs text-gray-600">Please rate all players to continue.</p>
          )}
        </div>
      </div>

      {reportingUser && (
        <ReportDialog 
          lobbyId={lobbyId}
          reportedUser={reportingUser}
          onClose={() => setReportingUser(null)}
        />
      )}
    </div>
  )
}
