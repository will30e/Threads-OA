import { Suspense } from 'react'
import { getFeed } from '@/lib/db/posts'
import { Feed } from '@/components/feed/Feed'
import { PostComposer } from '@/components/feed/PostComposer'
import { Spinner } from '@/components/ui/Spinner'

export const metadata = {
  title: 'OAthreads — Home',
}

async function FeedLoader() {
  const { posts, nextCursor } = await getFeed()
  return <Feed initialPosts={posts} initialCursor={nextCursor} />
}

export default function HomePage() {
  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 z-30 bg-background/80 backdrop-blur border-b border-border px-4 py-3">
        <h1 className="text-white font-semibold text-base">For you</h1>
      </div>

      {/* Composer */}
      <PostComposer placeholder="What's on your mind?" />

      {/* Feed */}
      <Suspense fallback={
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      }>
        <FeedLoader />
      </Suspense>
    </div>
  )
}
