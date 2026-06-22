import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { BackButton } from '@/components/ui/BackButton'
import { getPost, getReplies } from '@/lib/db/posts'
import { PostCard } from '@/components/feed/PostCard'
import { ReplyThread } from '@/components/feed/ReplyThread'
import { PostComposer } from '@/components/feed/PostComposer'

interface Props {
  params: { id: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost(params.id)
  if (!post) return { title: 'Thread not found — OAthreads' }
  const snippet = post.content.slice(0, 80) + (post.content.length > 80 ? '…' : '')
  return {
    title: `${post.author_display_name}: "${snippet}" — OAthreads`,
    description: post.content,
  }
}

export default async function PostPage({ params }: Props) {
  const [post, replies] = await Promise.all([
    getPost(params.id),
    getReplies(params.id),
  ])

  if (!post) notFound()

  return (
    <div>
      <div className="sticky top-0 z-30 bg-background/80 backdrop-blur border-b border-border px-4 py-3 flex items-center gap-3">
        <BackButton />
        <h1 className="text-white font-semibold text-base">Thread</h1>
      </div>

      {/* Root post */}
      <PostCard post={post} showThreadLine={replies.length > 0} />

      {/* Reply composer */}
      <PostComposer
        parentId={post.id}
        placeholder={`Reply to @${post.author_username}...`}
      />

      {/* Replies */}
      <ReplyThread replies={replies} />
    </div>
  )
}
