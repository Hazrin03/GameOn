import { getLobbies } from './fetchers'
import { LobbyList } from '@/components/matchmaking/LobbyList'
import { CreateLobbyForm } from '@/components/matchmaking/CreateLobbyForm'

export default async function LobbiesPage() {
  const lobbies = await getLobbies()

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold text-white">Find a Squad</h1>
            <p className="text-gray-400 mt-1">Browse active lobbies or start your own.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left: Create Form (Sticky optional but nice) */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <CreateLobbyForm />
            </div>
          </div>

          {/* Right: Lobby List */}
          <div className="lg:col-span-3">
            <LobbyList lobbies={lobbies} />
          </div>
        </div>
      </div>
    </div>
  )
}
