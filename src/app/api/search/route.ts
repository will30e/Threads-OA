import { NextRequest, NextResponse } from 'next/server'
import { search } from '@/lib/db/search'

export async function GET(req: NextRequest) {
  const q = new URL(req.url).searchParams.get('q') ?? ''
  if (q.length < 2) {
    return NextResponse.json({ posts: [], users: [] })
  }
  try {
    const results = await search(q)
    return NextResponse.json(results)
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}
