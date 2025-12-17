export interface FriendProfile {
  id: string
  username: string
  avatar_url: string | null
  level?: number
  is_online?: boolean // In future, via realtime presence
}

export interface Friendship {
  id: string
  friend_id: string
  friend: FriendProfile
  status: 'pending' | 'accepted' | 'blocked'
  is_incoming: boolean // True if logged-in user received the request
  created_at: string
}
