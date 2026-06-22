import { createClient } from '@/lib/supabase/server'
import type { Post, PaginatedPosts } from '@/types'

export async function getFeed(cursor?: string, limit = 20): Promise<PaginatedPosts> {
  const supabase = createClient()
  let query = supabase
    .from('posts_with_authors')
    .select('*')
    .is('parent_id', null)
    .order('created_at', { ascending: false })
    .limit(limit + 1)

  if (cursor) {
    query = query.lt('created_at', cursor)
  }

  const { data, error } = await query
  if (error) throw error

  const posts = (data ?? []) as Post[]
  const hasMore = posts.length > limit
  if (hasMore) posts.pop()

  return {
    posts,
    nextCursor: hasMore ? posts[posts.length - 1].created_at : null,
  }
}

export async function getPost(id: string): Promise<Post | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('posts_with_authors')
    .select('*')
    .eq('id', id)
    .single()

  if (error) return null
  return data as Post
}

export async function getReplies(parentId: string): Promise<Post[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('posts_with_authors')
    .select('*')
    .eq('parent_id', parentId)
    .order('created_at', { ascending: true })

  if (error) throw error
  return (data ?? []) as Post[]
}

export async function getUserPosts(authorId: string, limit = 20): Promise<Post[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('posts_with_authors')
    .select('*')
    .eq('author_id', authorId)
    .is('parent_id', null)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return (data ?? []) as Post[]
}
