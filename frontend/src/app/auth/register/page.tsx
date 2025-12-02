import { RegisterForm } from '@/components/auth/RegisterForm'

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-900">
      <div className="w-full max-w-md mb-8 text-center">
        <h1 className="text-2xl font-bold text-primary-500 mb-2">GameOn</h1>
      </div>
      <RegisterForm />
    </main>
  )
}
