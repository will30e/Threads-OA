import { PostCard } from './PostCard'
import type { Post } from '@/types'

interface ReplyThreadProps {
  replies: Post[]
}

export function ReplyThread({ replies }: ReplyThreadProps) {
  if (replies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted text-sm gap-2">
        <p>No replies yet. Start the conversation.</p>
      </div>
    )
  }

  return (
    <div>
      {replies.map((reply) => (
        <PostCard key={reply.id} post={reply} />
      ))}
    </div>
  )
}
