'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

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

export async function acceptFriendRequest(friendshipId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('friendships')
    .update({ 
      status: 'accepted',
      action_user_id: user.id
    })
    .eq('id', friendshipId)
    // Add extra safety check if needed to ensure user is one of the parties
  
  if (error) return { error: error.message }
  revalidatePath('/friends')
  return { success: true }
}

export async function declineFriendRequest(friendshipId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // For decline, we delete the row for now to allow re-requesting later
  // Or we could set status to 'declined' if we want cooldowns
  const { error } = await supabase
    .from('friendships')
    .delete()
    .eq('id', friendshipId)
  
  if (error) return { error: error.message }
  revalidatePath('/friends')
  return { success: true }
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
       .update({ status: 'blocked', action_user_id: user.id })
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
  return { success: true }
}

export async function getFriends() {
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
      user1:users!friendships_user_id_1_fkey(id, username, avatar_url, level),
      user2:users!friendships_user_id_2_fkey(id, username, avatar_url, level)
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
      status: 'accepted',
      is_incoming: false, // Doesn't matter for accepted
      created_at: f.created_at
    }
  })
}

export async function getPendingRequests() {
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
      status: 'pending',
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
