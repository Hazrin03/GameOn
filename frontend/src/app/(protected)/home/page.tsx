import { getUpcomingMatches, getPastMatches, getUserStats, getMissionStats } from './actions'
import { MatchList } from '@/components/dashboard/MatchList'
import { StatCard } from '@/components/dashboard/StatCard'
import { DailyMissions } from '@/components/dashboard/DailyMissions'
import { Gamepad2, Clock } from 'lucide-react'
import { signOut } from '@/app/auth/actions'

export default async function HomePage() {
  const upcoming = await getUpcomingMatches()
  const past = await getPastMatches()
  const stats = await getUserStats()
  const missionStats = await getMissionStats()

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400">Welcome back, Gamer.</p>
        </div>
        <form action={signOut}>
          <button className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-800 rounded-lg hover:bg-gray-700 border border-gray-700">
            Sign Out
          </button>
        </form>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard label="Total Games" value={stats.totalGames} icon={Gamepad2} />
        <StatCard label="Hours Played" value={stats.hoursPlayed} icon={Clock} />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[500px]">
        <div className="lg:col-span-2 grid grid-cols-1 gap-8 h-full">
           <MatchList 
            title="Upcoming Matches" 
            matches={upcoming} 
            emptyMessage="No upcoming matches scheduled."
            type="upcoming"
          />
          <MatchList 
            title="Recent History" 
            matches={past} 
            emptyMessage="No game history found."
            type="past"
          />
        </div>
        <div className="h-full">
          <DailyMissions stats={missionStats} />
        </div>
      </div>
    </div>
  )
}