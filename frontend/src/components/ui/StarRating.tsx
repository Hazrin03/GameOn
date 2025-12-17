'use client'

import { Star } from 'lucide-react'

interface StarRatingProps {
  rating: number
  max?: number
  onRatingChange?: (rating: number) => void
  size?: number
  readOnly?: boolean
}

export function StarRating({ 
  rating, 
  max = 5, 
  onRatingChange, 
  size = 20, 
  readOnly = false 
}: StarRatingProps) {
  
  return (
    <div className="flex gap-1">
      {Array.from({ length: max }).map((_, i) => {
        const starValue = i + 1
        const isFilled = starValue <= rating
        
        return (
          <button
            key={i}
            type="button"
            disabled={readOnly}
            onClick={() => !readOnly && onRatingChange?.(starValue)}
            className={`transition-colors ${readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110 active:scale-95'}`}
          >
            <Star 
              size={size} 
              className={`${isFilled ? 'fill-yellow-500 text-yellow-500' : 'text-gray-600'} transition-colors`} 
            />
          </button>
        )
      })}
    </div>
  )
}
