import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/config'
import { createClient } from '@/lib/supabase/admin'

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createClient()
  const userId = session.user.id
  const postId = params.id

  // Check if already liked
  const { data: existing } = await supabase
    .from('likes')
    .select('id')
    .eq('user_id', userId)
    .eq('post_id', postId)
    .maybeSingle()

  let liked: boolean
  if (existing) {
    await supabase.from('likes').delete().eq('user_id', userId).eq('post_id', postId)
    liked = false
  } else {
    await supabase.from('likes').insert({ user_id: userId, post_id: postId })
    liked = true
  }

  // Return fresh count from DB
  const { data: post } = await supabase
    .from('posts')
    .select('like_count')
    .eq('id', postId)
    .single()

  return NextResponse.json({ liked, like_count: post?.like_count ?? 0 })
}
