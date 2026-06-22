import { createClient } from '@/lib/supabase/server'
import type { Post, User, SearchResults } from '@/types'

export async function search(query: string): Promise<SearchResults> {
  if (!query || query.length < 2) return { posts: [], users: [] }

  const supabase = createClient()

  const [postsResult, usersResult] = await Promise.all([
    supabase
      .from('posts_with_authors')
      .select('*')
      .ilike('content', `%${query}%`)
      .is('parent_id', null)
      .order('created_at', { ascending: false })
      .limit(20),

    supabase
      .from('users')
      .select('*')
      .or(`display_name.ilike.%${query}%,username.ilike.%${query}%`)
      .limit(10),
  ])

  return {
    posts: (postsResult.data ?? []) as Post[],
    users: (usersResult.data ?? []) as User[],
  }
}
