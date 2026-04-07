import Link from 'next/link'
import { Gamepad2 } from 'lucide-react'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gaming-background relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary-600/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="text-center space-y-8 animate-fade-in relative z-10">
        <div className="flex flex-col items-center gap-6 mb-4">
          <div className="w-24 h-24 bg-primary-600/20 rounded-[2rem] flex items-center justify-center border border-primary-500/30 text-primary-500 shadow-2xl shadow-primary-500/20">
            <Gamepad2 size={56} />
          </div>
          <h1 className="text-7xl font-gaming font-bold text-white uppercase tracking-[0.2em]">
            Game<span className="text-primary-500">On</span>
          </h1>
        </div>
        
        <p className="text-xl text-gray-400 max-w-lg mx-auto leading-relaxed">
          The ultimate arena to <span className="text-primary-400 font-semibold">find your squad</span> and conquer the leaderboard.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-6 justify-center pt-8">
          <Link
            href="/auth/register"
            className="px-10 py-4 bg-primary-600 text-white rounded-xl font-bold uppercase tracking-widest hover:bg-primary-500 transition-all shadow-[0_0_20px_rgba(124,58,237,0.3)] hover:shadow-[0_0_30px_rgba(124,58,237,0.5)] hover:-translate-y-1"
          >
            Join the Arena
          </Link>
          <Link
            href="/auth/login"
            className="px-10 py-4 bg-gray-800 text-white rounded-xl font-bold uppercase tracking-widest hover:bg-gray-700 transition-all border border-gray-700 hover:border-gray-600 hover:-translate-y-1"
          >
            Operator Login
          </Link>
        </div>
      </div>
    </main>
  )
}

