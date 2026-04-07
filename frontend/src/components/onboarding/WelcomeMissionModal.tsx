'use client'

import { OnboardingStatus } from '@/types/auth'
import { CheckCircle, Circle, X } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface WelcomeMissionModalProps {
  status: OnboardingStatus
  onDismiss: () => void
  open: boolean
}

export function WelcomeMissionModal({ status, onDismiss, open }: WelcomeMissionModalProps) {
  const router = useRouter()
  if (!open) return null

  const steps = [
    { key: 'upload_avatar', label: 'Upload Avatar', desc: 'Show us your face!' },
    { key: 'add_game', label: 'Add First Game', desc: 'What are you playing?' },
    { key: 'verify_email', label: 'Verify Email', desc: 'Secure your account.' },
  ] as const

  const completedCount = Object.values(status.steps).filter(Boolean).length
  const total = steps.length

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-gray-800 border border-gray-700 rounded-xl shadow-2xl p-6 relative">
        <button 
          onClick={onDismiss}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Welcome, Gamer! 🎮</h2>
          <p className="text-gray-400">Complete your profile to start matchmaking.</p>
        </div>

        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-400 mb-2">
            <span>Mission Progress</span>
            <span>{completedCount}/{total}</span>
          </div>
          <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary-500 transition-all duration-500 ease-out"
              style={{ width: `${(completedCount / total) * 100}%` }}
            />
          </div>
        </div>

        <div className="space-y-3">
          {steps.map((step) => {
            const isCompleted = status.steps[step.key]
            return (
              <div 
                key={step.key}
                onClick={() => {
                  router.push('/profile')
                }}
                className={`flex items-center p-4 rounded-lg border transition-all cursor-pointer
                  ${isCompleted 
                    ? 'bg-primary-900/20 border-primary-500/50' 
                    : 'bg-gray-700/50 border-gray-600 hover:bg-gray-700 hover:border-gray-500'
                  }`}
              >
                <div className={`mr-4 ${isCompleted ? 'text-primary-400' : 'text-gray-500'}`}>
                  {isCompleted ? <CheckCircle size={24} /> : <Circle size={24} />}
                </div>
                <div>
                  <h3 className={`font-semibold ${isCompleted ? 'text-primary-100' : 'text-white'}`}>
                    {step.label}
                  </h3>
                  <p className="text-sm text-gray-400">{step.desc}</p>
                </div>
              </div>
            )
          })}
        </div>

        {status.completed && (
          <div className="mt-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg text-center animate-bounce-in">
            <p className="text-green-200 font-bold">🎉 All Systems Go! You are ready.</p>
          </div>
        )}
      </div>
    </div>
  )
}
