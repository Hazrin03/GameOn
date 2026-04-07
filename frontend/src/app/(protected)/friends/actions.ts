'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { Friendship, FriendProfile } from '@/types/social'

export async function sendFriendRequest(targetUserId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  if (user.id === targetUserId) return { error: 'Cannot add yourself' }

  // Check if friendship already exists
  const { data: existing } = await supabase
    .from('friendships')
    .select('id, status')
    .or(`and(user_id_1.eq.${user.id},user_id_2.eq.${targetUserId}),and(user_id_1.eq.${targetUserId},user_id_2.eq.${user.id})`)
    .single()

  if (existing) {
    if (existing.status === 'blocked') return { error: 'Cannot add this user' }
    if (existing.status === 'accepted') return { error: 'Already friends' }
    if (existing.status === 'pending') return { error: 'Request already pending' }
  }

  const { error } = await supabase
    .from('friendships')
    .insert({
      user_id_1: user.id,
      user_id_2: targetUserId,
      status: 'pending',
      action_user_id: user.id
    })

  if (error) return { error: error.message }
  
  revalidatePath('/friends')
  return { success: true }
}

export async function acceptFriendRequest(targetUserId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('friendships')
    .update({ 
      status: 'accepted',
      action_user_id: user.id,
      updated_at: new Date().toISOString()
    })
    .or(`and(user_id_1.eq.${user.id},user_id_2.eq.${targetUserId}),and(user_id_1.eq.${targetUserId},user_id_2.eq.${user.id})`)
  
  if (error) return { error: error.message }
  revalidatePath('/friends')
  revalidatePath(`/profile/${targetUserId}`)
  return { success: true }
}

export async function declineFriendRequest(targetUserId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('friendships')
    .delete()
    .or(`and(user_id_1.eq.${user.id},user_id_2.eq.${targetUserId}),and(user_id_1.eq.${targetUserId},user_id_2.eq.${user.id})`)
  
  if (error) return { error: error.message }
  revalidatePath('/friends')
  revalidatePath(`/profile/${targetUserId}`)
  return { success: true }
}

export async function cancelFriendRequest(targetUserId: string) {
  return declineFriendRequest(targetUserId) // Cancellation is effectively the same as declining/deleting the pending row
}

export async function removeFriend(targetUserId: string) {
  return declineFriendRequest(targetUserId) // Removing a friend deletes the row
}

export async function blockUser(targetUserId: string) {
  // Logic: Upsert friendship row with status 'blocked'
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

   // Check if friendship already exists
   const { data: existing } = await supabase
   .from('friendships')
   .select('id')
   .or(`and(user_id_1.eq.${user.id},user_id_2.eq.${targetUserId}),and(user_id_1.eq.${targetUserId},user_id_2.eq.${user.id})`)
   .single()

  let error;
  if (existing) {
     const { error: err } = await supabase
       .from('friendships')
       .update({ 
         status: 'blocked', 
         action_user_id: user.id,
         updated_at: new Date().toISOString()
       })
       .eq('id', existing.id)
     error = err
  } else {
     const { error: err } = await supabase
       .from('friendships')
       .insert({
         user_id_1: user.id,
         user_id_2: targetUserId,
         status: 'blocked',
         action_user_id: user.id
       })
     error = err
  }

  if (error) return { error: error.message }
  revalidatePath('/friends')
  revalidatePath(`/profile/${targetUserId}`)
  return { success: true }
}

export async function getFriends(): Promise<Friendship[]> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  // Fetch accepted friendships where user is either 1 or 2
  const { data } = await supabase
    .from('friendships')
    .select(`
      id,
      user_id_1,
      user_id_2,
      status,
      created_at,
      user1:users!friendships_user_id_1_fkey(id, username, avatar_url, level, game_identities(platform, handle)),
      user2:users!friendships_user_id_2_fkey(id, username, avatar_url, level, game_identities(platform, handle))
    `)
    .eq('status', 'accepted')
    .or(`user_id_1.eq.${user.id},user_id_2.eq.${user.id}`)

  if (!data) return []

  // Map to a clean list of "Friend" profiles
  return data.map((f: any) => {
    const isUser1 = f.user_id_1 === user.id
    const friendProfile = isUser1 ? f.user2 : f.user1
    return {
      id: f.id,
      friend_id: friendProfile.id,
      friend: friendProfile,
      status: 'accepted' as const,
      is_incoming: false, // Doesn't matter for accepted
      created_at: f.created_at
    }
  })
}

export async function getPendingRequests(): Promise<Friendship[]> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  // Pending requests:
  // Incoming: user_id_2 = me, status = pending
  // Outgoing: user_id_1 = me, status = pending
  
  const { data } = await supabase
    .from('friendships')
    .select(`
      id,
      user_id_1,
      user_id_2,
      status,
      created_at,
      user1:users!friendships_user_id_1_fkey(id, username, avatar_url, level),
      user2:users!friendships_user_id_2_fkey(id, username, avatar_url, level)
    `)
    .eq('status', 'pending')
    .or(`user_id_1.eq.${user.id},user_id_2.eq.${user.id}`)

  if (!data) return []

  return data.map((f: any) => {
    const isIncoming = f.user_id_2 === user.id
    const friendProfile = isIncoming ? f.user1 : f.user2
    return {
      id: f.id,
      friend_id: friendProfile.id,
      friend: friendProfile,
      status: 'pending' as const,
      is_incoming: isIncoming,
      created_at: f.created_at
    }
  })
}

export async function searchUsers(query: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  if (!query || query.length < 2) return []

  // 1. Find users matching username
  const { data: users } = await supabase
    .from('users')
    .select('id, username, avatar_url, level')
    .ilike('username', `%${query}%`)
    .neq('id', user.id)
    .limit(10)

  if (!users || users.length === 0) return []

  // 2. Check friendship status for each
  const results = await Promise.all(users.map(async (u) => {
    // Check if there is ANY friendship row
    const { data: friendship } = await supabase
      .from('friendships')
      .select('id, status, user_id_1, user_id_2')
      .or(`and(user_id_1.eq.${user.id},user_id_2.eq.${u.id}),and(user_id_1.eq.${u.id},user_id_2.eq.${user.id})`)
      .single()

    let status: 'none' | 'pending_sent' | 'pending_received' | 'accepted' | 'blocked' = 'none'

    if (friendship) {
      if (friendship.status === 'accepted') status = 'accepted'
      else if (friendship.status === 'blocked') status = 'blocked'
      else if (friendship.status === 'pending') {
         status = friendship.user_id_1 === user.id ? 'pending_sent' : 'pending_received'
      }
    }

    return {
      ...u,
      friendship_status: status
    }
  }))

  return results
}

export async function getFriendRecommendations(): Promise<FriendProfile[]> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  // 1. Get IDs of existing friends/requests to exclude
  const { data: relations } = await supabase
    .from('friendships')
    .select('user_id_1, user_id_2')
    .or(`user_id_1.eq.${user.id},user_id_2.eq.${user.id}`)
  
  const excludedIds = new Set<string>([user.id])
  relations?.forEach(r => {
    excludedIds.add(r.user_id_1)
    excludedIds.add(r.user_id_2)
  })

  // 2. Fetch random users (limit 20, then shuffle/slice in memory for this MVP)
  // In a real app, use a proper random query or recommendation engine
  const { data: candidates } = await supabase
    .from('users')
    .select('id, username, avatar_url, level, game_identities(platform, handle)')
    .limit(50)

  if (!candidates) return []

  const recommendations = candidates
    .filter((u: any) => !excludedIds.has(u.id))
    .sort(() => Math.random() - 0.5)
    .slice(0, 5)

  return recommendations
}
