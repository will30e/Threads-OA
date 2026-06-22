import { createClient } from '@/lib/supabase/server'
import type { User } from '@/types'

export async function getUserByUsername(username: string): Promise<User | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('username', username)
    .single()

  if (error) return null
  return data as User
}

export async function getFollowStatus(followerId: string, followingId: string): Promise<boolean> {
  const supabase = createClient()
  const { data } = await supabase
    .from('follows')
    .select('id')
    .eq('follower_id', followerId)
    .eq('following_id', followingId)
    .maybeSingle()

  return !!data
}
