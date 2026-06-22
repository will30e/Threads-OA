import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/config'
import { createClient } from '@/lib/supabase/admin'
import { getUserByUsername } from '@/lib/db/users'

export async function POST(_req: NextRequest, { params }: { params: { username: string } }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const target = await getUserByUsername(params.username)
  if (!target) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  if (target.id === session.user.id) {
    return NextResponse.json({ error: 'Cannot follow yourself' }, { status: 400 })
  }

  const supabase = createClient()
  const followerId = session.user.id
  const followingId = target.id

  const { data: existing } = await supabase
    .from('follows')
    .select('id')
    .eq('follower_id', followerId)
    .eq('following_id', followingId)
    .maybeSingle()

  if (existing) {
    await supabase.from('follows').delete()
      .eq('follower_id', followerId)
      .eq('following_id', followingId)
    return NextResponse.json({ following: false })
  } else {
    await supabase.from('follows').insert({ follower_id: followerId, following_id: followingId })
    return NextResponse.json({ following: true })
  }
}
