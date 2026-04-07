'use client'

import { useState, useEffect } from 'react'
import { OnboardingStatus } from '@/types/auth'
import { MissionWidget } from '../dashboard/MissionWidget'
import { updateOnboardingStep, dismissMission } from '@/app/onboarding/actions'
import dynamic from 'next/dynamic'

const WelcomeMissionModal = dynamic(() => 
  import('./WelcomeMissionModal').then(mod => mod.WelcomeMissionModal),
  { ssr: false }
)

export function OnboardingManager({ 
  initialStatus, 
  isEmailVerified 
}: { 
  initialStatus: OnboardingStatus,
  isEmailVerified: boolean 
}) {
  // Initialize open state: Open if NOT dismissed AND NOT completed
  const [isOpen, setIsOpen] = useState(!initialStatus.dismissed && !initialStatus.completed)

  // Auto-verify email step if confirmed in Auth but not in mission status
  useEffect(() => {
    if (isEmailVerified && !initialStatus.steps.verify_email) {
      updateOnboardingStep('verify_email', true)
    }
  }, [isEmailVerified, initialStatus.steps.verify_email])

  const handleDismiss = async () => {
    setIsOpen(false)
    await dismissMission()
  }

  return (
    <>
      <WelcomeMissionModal 
        status={initialStatus} 
        open={isOpen} 
        onDismiss={handleDismiss}
      />
      {/* Show widget if it's closed AND not completed */}
      {!isOpen && !initialStatus.completed && (
         <MissionWidget onClick={() => setIsOpen(true)} completed={initialStatus.completed} />
      )}
    </>
  )
}
