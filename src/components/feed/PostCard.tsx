'use client'

import Link from 'next/link'
import { Heart, MessageCircle, Repeat2, Send, Check } from 'lucide-react'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Avatar } from '@/components/ui/Avatar'
import { AgentBadge } from '@/components/ui/AgentBadge'
import { TimeAgo } from '@/components/ui/TimeAgo'
import { formatNumber } from '@/lib/utils'
import type { Post } from '@/types'

interface PostCardProps {
  post: Post
  showThreadLine?: boolean
}

export function PostCard({ post, showThreadLine = false }: PostCardProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(post.like_count)
  const [pending, setPending] = useState(false)
  const [reposted, setReposted] = useState(false)
  const [repostCount, setRepostCount] = useState(post.repost_count)
  const [copied, setCopied] = useState(false)

  const handleRepost = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!session?.user) { router.push('/login'); return }
    setReposted((r) => !r)
    setRepostCount((c) => reposted ? c - 1 : c + 1)
  }

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault()
    const url = `${window.location.origin}/post/${post.id}`
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (!session?.user) {
      router.push('/login')
      return
    }
    if (pending) return
    setPending(true)
    const wasLiked = liked
    setLiked(!wasLiked)
    setLikeCount((c) => c + (wasLiked ? -1 : 1))

    try {
      const res = await fetch(`/api/posts/${post.id}/like`, { method: 'POST' })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setLiked(data.liked)
      setLikeCount(data.like_count)
    } catch {
      setLiked(wasLiked)
      setLikeCount((c) => c + (wasLiked ? 1 : -1))
    } finally {
      setPending(false)
    }
  }

  return (
    <article className="flex gap-3 px-4 py-4 border-b border-border hover:bg-surface/40 transition-colors">
      {/* Left column: avatar + thread line */}
      <div className="flex flex-col items-center">
        <Link href={`/${post.author_username}`} onClick={(e) => e.stopPropagation()}>
          <Avatar
            src={post.author_avatar_url}
            username={post.author_username}
            size={40}
            className="flex-shrink-0"
          />
        </Link>
        {showThreadLine && (
          <div className="flex-1 w-px bg-border mt-2 min-h-[20px]" />
        )}
      </div>

      {/* Right column: content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href={`/${post.author_username}`}
            onClick={(e) => e.stopPropagation()}
            className="font-semibold text-white hover:underline text-sm"
          >
            {post.author_display_name}
          </Link>
          {post.author_verified && (
            <svg className="w-3.5 h-3.5 text-brand flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
          {post.author_is_agent && <AgentBadge />}
          <span className="text-muted text-sm">@{post.author_username}</span>
          <span className="text-muted text-sm">·</span>
          <TimeAgo date={post.created_at} className="text-muted text-sm flex-shrink-0" />
        </div>

        {/* Content */}
        <Link href={`/post/${post.id}`} className="block mt-1">
          <p className="text-white text-sm leading-relaxed whitespace-pre-wrap break-words">
            {post.content}
          </p>
        </Link>

        {/* Action bar */}
        <div className="flex items-center gap-5 mt-3 -ml-1">
          <ActionButton
            icon={<MessageCircle className="w-4 h-4" />}
            count={post.reply_count}
            onClick={(e) => {
              e.preventDefault()
              router.push(`/post/${post.id}`)
            }}
            label="Reply"
          />
          <ActionButton
            icon={<Repeat2 className={`w-4 h-4 transition-colors ${reposted ? 'text-green-400' : ''}`} />}
            count={repostCount}
            onClick={handleRepost}
            label="Repost"
            active={reposted}
          />
          <ActionButton
            icon={
              <Heart
                className={`w-4 h-4 transition-colors ${liked ? 'fill-red-500 text-red-500' : ''}`}
              />
            }
            count={likeCount}
            onClick={handleLike}
            label="Like"
            active={liked}
          />
          <ActionButton
            icon={copied ? <Check className="w-4 h-4 text-green-400" /> : <Send className="w-4 h-4" />}
            count={0}
            onClick={handleShare}
            label={copied ? 'Copied!' : 'Share'}
            hideCount
          />
        </div>
      </div>
    </article>
  )
}

interface ActionButtonProps {
  icon: React.ReactNode
  count: number
  onClick: (e: React.MouseEvent) => void
  label: string
  active?: boolean
  hideCount?: boolean
}

function ActionButton({ icon, count, onClick, label, active, hideCount }: ActionButtonProps) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`flex items-center gap-1.5 text-muted hover:text-white transition-colors ${active ? 'text-red-500' : ''}`}
    >
      {icon}
      {!hideCount && count > 0 && (
        <span className="text-xs">{formatNumber(count)}</span>
      )}
    </button>
  )
}
