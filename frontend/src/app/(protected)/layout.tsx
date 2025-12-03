import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { OnboardingManager } from '@/components/onboarding/OnboardingManager'
import { OnboardingStatus } from '@/types/auth'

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
  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('onboarding_status')
    .eq('id', user.id)
    .single()

  console.log('DEBUG: User ID:', user.id)
  console.log('DEBUG: Profile Fetch Error:', profileError)
  console.log('DEBUG: Profile Data:', profile)

  const status = profile?.onboarding_status as unknown as OnboardingStatus

  return (
    <>
      {children}
      {status && <OnboardingManager initialStatus={status} />}
    </>
  )
}
