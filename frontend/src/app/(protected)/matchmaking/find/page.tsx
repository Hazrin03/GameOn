import { getRecommendedLobbies } from './actions'
import FindMatchClient from '@/components/matchmaking/FindMatchClient'

export default async function FindMatchPage() {
  const recommended = await getRecommendedLobbies()

  return <FindMatchClient recommendedLobbies={recommended} />
}
