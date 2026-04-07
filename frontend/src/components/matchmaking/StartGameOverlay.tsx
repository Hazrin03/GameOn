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
      }, 5000)
      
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
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-primary-900/40 backdrop-blur-md transition-opacity duration-500 animate-in fade-in">
      <div className="text-center transform transition-all duration-700 ease-out scale-100 animate-in zoom-in-50">
        <h1 className="text-9xl font-black text-yellow-400 mb-6 filter drop-shadow-[6px_6px_0px_rgba(0,0,0,1)] animate-bounce hover:scale-110 transition-transform cursor-default select-none -rotate-2">
          GameOn!
        </h1>
        
        <div className={`transition-all duration-500 transform ${showText ? 'opacity-100 scale-100 rotate-1' : 'opacity-0 scale-50 rotate-0'}`}>
          <div className="bg-white p-1 rounded-3xl shadow-[10px_10px_0px_rgba(0,0,0,0.2)]">
            <p className="text-2xl text-primary-600 font-black px-8 py-4 bg-primary-50 rounded-[1.4rem] border-4 border-primary-600 uppercase tracking-tight">
              Proceed to your Game
            </p>
          </div>
        </div>
      </div>
      
      {/* Cartoonish background elements */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-yellow-400/30 rounded-full blur-2xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-primary-400/30 rounded-full blur-3xl animate-pulse delay-700"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-500/10 rounded-full border-[40px] border-dashed border-primary-500/20 animate-[spin_20s_linear_infinite]"></div>
      </div>
    </div>
  )
}