import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/config'
import { getUserByUsername, getFollowStatus } from '@/lib/db/users'
import { getUserPosts } from '@/lib/db/posts'

export async function GET(_req: NextRequest, { params }: { params: { username: string } }) {
  const [user, session] = await Promise.all([
    getUserByUsername(params.username),
    auth(),
  ])

  if (!user) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const [posts, isFollowing] = await Promise.all([
    getUserPosts(user.id),
    session?.user?.id && session.user.id !== user.id
      ? getFollowStatus(session.user.id, user.id)
      : Promise.resolve(false),
  ])

  return NextResponse.json({ user, posts, isFollowing })
}
