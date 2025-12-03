import Link from 'next/link'
import { Search, Plus, ArrowLeft } from 'lucide-react'

export default function MatchmakingLandingPage() {
  return (
    <div className="min-h-screen bg-gray-900 p-8 flex flex-col">
      <div className="mb-8">
        <Link href="/home" className="text-gray-400 hover:text-white flex items-center gap-2 mb-4">
          <ArrowLeft size={20} /> Back to Dashboard
        </Link>
        <h1 className="text-4xl font-bold text-white">Matchmaking</h1>
        <p className="text-gray-400 mt-2">Choose how you want to squad up.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto w-full flex-1 items-center">
        <Link href="/matchmaking/find" className="group">
          <div className="bg-gray-800 border border-gray-700 p-12 rounded-2xl hover:bg-gray-750 hover:border-primary-500 transition-all cursor-pointer h-full flex flex-col items-center text-center shadow-xl hover:shadow-primary-500/10">
            <div className="w-24 h-24 bg-primary-900/30 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Search size={48} className="text-primary-400" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Find a Match</h2>
            <p className="text-gray-400 text-lg">
              Browse active lobbies and filter by game, rank, and role preferences.
            </p>
          </div>
        </Link>

        <Link href="/matchmaking/host" className="group">
          <div className="bg-gray-800 border border-gray-700 p-12 rounded-2xl hover:bg-gray-750 hover:border-green-500 transition-all cursor-pointer h-full flex flex-col items-center text-center shadow-xl hover:shadow-green-500/10">
            <div className="w-24 h-24 bg-green-900/30 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Plus size={48} className="text-green-400" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Host a Lobby</h2>
            <p className="text-gray-400 text-lg">
              Create your own squad, set requirements, and schedule a game time.
            </p>
          </div>
        </Link>
      </div>
    </div>
  )
}
