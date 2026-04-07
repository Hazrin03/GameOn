import { getFriends, getPendingRequests } from './actions'
import { FriendList } from '@/components/social/FriendList'
import { FriendSearch } from '@/components/social/FriendSearch'
import { FriendRecommendations } from '@/components/social/FriendRecommendations'
import { Users } from 'lucide-react'

export default async function FriendsPage() {
  const friends = await getFriends()
  const requests = await getPendingRequests()

  return (
    <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Users className="text-primary-500" />
              Friends
            </h1>
            <p className="text-gray-400">Manage your social circle.</p>
          </div>
        </div>

        <FriendList friends={friends} requests={requests} />
      </div>

      <div className="lg:col-span-1 space-y-8">
        <FriendSearch />
      </div>
    </div>
  )
}
