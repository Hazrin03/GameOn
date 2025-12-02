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

export function OnboardingManager({ initialStatus }: { initialStatus: OnboardingStatus }) {
  // Initialize open state: Open if NOT dismissed AND NOT completed
  const [isOpen, setIsOpen] = useState(!initialStatus.dismissed && !initialStatus.completed)

  // If status updates from server (e.g. revalidate), we might want to reflect that?
  // But we don't want to force-open if user just closed it locally without dismissing.
  // For now, simple logic.

  const handleDismiss = async () => {
    setIsOpen(false)
    await dismissMission()
  }

  const handleUpdate = async (step: any) => {
    await updateOnboardingStep(step, true)
  }

  return (
    <>
      <WelcomeMissionModal 
        status={initialStatus} 
        open={isOpen} 
        onDismiss={handleDismiss}
        onUpdateStep={handleUpdate}
      />
      {/* Show widget if it's closed (either dismissed, completed, or manually closed) */}
      {!isOpen && (
         <MissionWidget onClick={() => setIsOpen(true)} completed={initialStatus.completed} />
      )}
    </>
  )
}
