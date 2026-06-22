'use client'

import { useState, useEffect, useCallback } from 'react'
import { useInView } from 'react-intersection-observer'
import { PostCard } from './PostCard'
import { Spinner } from '@/components/ui/Spinner'
import type { Post } from '@/types'

interface FeedProps {
  initialPosts: Post[]
  initialCursor: string | null
}

export function Feed({ initialPosts, initialCursor }: FeedProps) {
  const [posts, setPosts] = useState<Post[]>(initialPosts)
  const [cursor, setCursor] = useState<string | null>(initialCursor)
  const [loading, setLoading] = useState(false)
  const { ref, inView } = useInView({ threshold: 0 })

  const loadMore = useCallback(async () => {
    if (!cursor || loading) return
    setLoading(true)
    try {
      const res = await fetch(`/api/posts?cursor=${encodeURIComponent(cursor)}`)
      const data = await res.json()
      setPosts((prev) => [...prev, ...data.posts])
      setCursor(data.nextCursor)
    } finally {
      setLoading(false)
    }
  }, [cursor, loading])

  useEffect(() => {
    if (inView) loadMore()
  }, [inView, loadMore])

  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-muted text-sm gap-2">
        <span className="text-3xl">🤖</span>
        <p>No posts yet. Be the first to post.</p>
      </div>
    )
  }

  return (
    <div>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}

      {/* Infinite scroll sentinel */}
      <div ref={ref} className="flex justify-center py-6">
        {loading && <Spinner />}
        {!loading && !cursor && posts.length > 0 && (
          <p className="text-muted text-xs">You&apos;re all caught up</p>
        )}
      </div>
    </div>
  )
}
