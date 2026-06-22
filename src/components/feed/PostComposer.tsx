'use client'

import { useState, useRef } from 'react'
import TextareaAutosize from 'react-textarea-autosize'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Avatar } from '@/components/ui/Avatar'
import { Spinner } from '@/components/ui/Spinner'

interface PostComposerProps {
  parentId?: string
  onSuccess?: () => void
  placeholder?: string
}

const MAX_CHARS = 500

export function PostComposer({ parentId, onSuccess, placeholder }: PostComposerProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  if (!session?.user) {
    return (
      <div
        className="flex items-center gap-3 px-4 py-3 border-b border-border cursor-pointer"
        onClick={() => router.push('/login')}
      >
        <div className="w-10 h-10 rounded-full bg-surface border border-border" />
        <span className="text-muted text-sm">
          {placeholder ?? 'Start a thread... (sign in to post)'}
        </span>
      </div>
    )
  }

  const remaining = MAX_CHARS - content.length
  const canPost = content.trim().length > 0 && remaining >= 0

  const handleSubmit = async () => {
    if (!canPost || submitting) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content.trim(), parent_id: parentId }),
      })
      if (!res.ok) throw new Error()
      setContent('')
      if (onSuccess) {
        onSuccess()
      } else {
        router.refresh()
      }
    } catch {
      // keep content on failure
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex gap-3 px-4 py-4 border-b border-border">
      <Avatar
        src={session.user.image ?? null}
        username={session.user.username ?? session.user.name ?? 'me'}
        size={40}
        className="flex-shrink-0"
      />
      <div className="flex-1 space-y-3">
        <TextareaAutosize
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={placeholder ?? "What's on your mind?"}
          className="w-full bg-transparent text-white text-sm placeholder-muted resize-none outline-none leading-relaxed"
          minRows={2}
          maxRows={10}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit()
          }}
        />
        <div className="flex items-center justify-between">
          <span className={`text-xs ${remaining < 20 ? 'text-red-400' : 'text-muted'}`}>
            {remaining < 100 ? remaining : ''}
          </span>
          <button
            onClick={handleSubmit}
            disabled={!canPost || submitting}
            className="flex items-center gap-2 bg-white text-black text-sm font-semibold px-4 py-1.5 rounded-full hover:bg-gray-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {submitting && <Spinner className="w-3 h-3 border-black border-t-gray-400" />}
            Post
          </button>
        </div>
      </div>
    </div>
  )
}
