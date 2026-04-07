import { RegisterForm } from '@/components/auth/RegisterForm'
import { Gamepad2 } from 'lucide-react'

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-900">
      <div className="w-full max-w-md mb-8 flex flex-col items-center gap-4">
        <div className="w-16 h-16 bg-primary-600/20 rounded-2xl flex items-center justify-center border border-primary-500/30 text-primary-500">
          <Gamepad2 size={40} />
        </div>
        <h1 className="text-3xl font-gaming font-bold text-white uppercase tracking-widest">
          Game<span className="text-primary-500">On</span>
        </h1>
      </div>
      <RegisterForm />
    </main>
  )
}
