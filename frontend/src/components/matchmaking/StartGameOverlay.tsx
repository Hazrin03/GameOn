'use client'

import { useEffect, useState } from 'react'

interface StartGameOverlayProps {
  isVisible: boolean
  onComplete?: () => void
}

export function StartGameOverlay({ isVisible, onComplete }: StartGameOverlayProps) {
  const [showContent, setShowContent] = useState(false)
  const [showText, setShowText] = useState(false)

  useEffect(() => {
    if (isVisible) {
      setShowContent(true)
      const textTimer = setTimeout(() => setShowText(true), 500)
      const completeTimer = setTimeout(() => {
        if (onComplete) onComplete()
      }, 3000)
      
      return () => {
        clearTimeout(textTimer)
        clearTimeout(completeTimer)
      }
    } else {
      setShowContent(false)
      setShowText(false)
    }
  }, [isVisible, onComplete])

  if (!isVisible && !showContent) return null

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-sm transition-opacity duration-500 animate-in fade-in">
      <div className="text-center transform transition-all duration-700 ease-out scale-100 animate-in zoom-in-50">
        <h1 className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-purple-600 mb-4 filter drop-shadow-[0_0_20px_rgba(168,85,247,0.5)] animate-pulse">
          GameOn
        </h1>
        
        <div className={`transition-all duration-700 transform ${showText ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <p className="text-2xl text-white font-light tracking-widest uppercase">
            Proceed to the game
          </p>
        </div>
      </div>
      
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary-600/20 rounded-full blur-[100px] animate-pulse"></div>
      </div>
    </div>
  )
}