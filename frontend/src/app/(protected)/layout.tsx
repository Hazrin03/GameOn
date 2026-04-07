import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { OnboardingManager } from '@/components/onboarding/OnboardingManager'
import { OnboardingStatus } from '@/types/auth'
import { Sidebar } from '@/components/layout/Sidebar'
import { MobileNav } from '@/components/layout/MobileNav'

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/auth/login')
  }

  // Fetch profile for onboarding status
  const { data: profile } = await supabase
    .from('users')
    .select('onboarding_status')
    .eq('id', user.id)
    .single()

  const status = (profile?.onboarding_status as unknown as OnboardingStatus) || {
    completed: false,
    dismissed: false,
    steps: { upload_avatar: false, add_game: false, verify_email: false }
  }

  const isEmailVerified = !!user.email_confirmed_at

  return (
    <div className="flex min-h-screen bg-gray-900">
      <Sidebar />
      <main className="flex-1 md:pl-64 pb-16 md:pb-0 min-h-screen overflow-y-auto bg-gray-900">
        {children}
      </main>
      <MobileNav />
      {status && (
        <OnboardingManager 
          initialStatus={status} 
          isEmailVerified={isEmailVerified} 
        />
      )}
    </div>
  )
}
