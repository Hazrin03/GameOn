'use server'

import { createClient } from '@/lib/supabase/server'
import { registerSchema, type RegisterFormData, loginSchema, type LoginFormData } from '@/lib/validations/auth'
import { redirect } from 'next/navigation'

export async function signUp(data: RegisterFormData) {
  const result = registerSchema.safeParse(data)
  if (!result.success) {
    return { error: 'Invalid data' }
  }

  const supabase = createClient()
  const { email, password, username, gender } = result.data

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        username,
        gender,
      },
    },
  })

  if (error) {
    return { error: error.message }
  }

  redirect('/onboarding')
}

export async function signIn(data: LoginFormData) {
  const result = loginSchema.safeParse(data)
  if (!result.success) {
    return { error: 'Invalid data' }
  }

  const supabase = createClient()
  const { email, password } = result.data

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  redirect('/home')
}

export async function signOut() {
  const supabase = createClient()
  await supabase.auth.signOut()
  redirect('/auth/login')
}
