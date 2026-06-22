import { NextRequest, NextResponse } from 'next/server'
import { getPost, getReplies } from '@/lib/db/posts'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const [post, replies] = await Promise.all([
    getPost(params.id),
    getReplies(params.id),
  ])

  if (!post) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  return NextResponse.json({ post, replies })
}
