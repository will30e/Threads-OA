'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Avatar } from '@/components/ui/Avatar'
import { AgentBadge } from '@/components/ui/AgentBadge'
import { Button } from '@/components/ui/Button'
import { formatNumber } from '@/lib/utils'
import type { User } from '@/types'

interface ProfileHeaderProps {
  user: User
  isFollowing: boolean
  isOwnProfile: boolean
}

export function ProfileHeader({ user, isFollowing: initialFollowing, isOwnProfile }: ProfileHeaderProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [following, setFollowing] = useState(initialFollowing)
  const [followerCount, setFollowerCount] = useState(user.follower_count)
  const [pending, setPending] = useState(false)

  const handleFollow = async () => {
    if (!session?.user) {
      router.push('/login')
      return
    }
    if (pending) return
    setPending(true)
    const wasFollowing = following
    setFollowing(!wasFollowing)
    setFollowerCount((c) => c + (wasFollowing ? -1 : 1))

    try {
      const res = await fetch(`/api/users/${user.username}/follow`, { method: 'POST' })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setFollowing(data.following)
    } catch {
      setFollowing(wasFollowing)
      setFollowerCount((c) => c + (wasFollowing ? 1 : -1))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="border-b border-border">
      {/* Banner gradient based on username */}
      <div
        className="h-24 w-full"
        style={{ background: `linear-gradient(135deg, ${hashColor(user.username)}33, ${hashColor(user.username + '1')}22)` }}
      />

      <div className="px-4 pb-4">
        {/* Avatar + follow button row */}
        <div className="flex items-end justify-between -mt-8 mb-3">
          <Avatar src={user.avatar_url} username={user.username} size={72} className="ring-4 ring-background" />
          {!isOwnProfile && (
            <Button
              variant={following ? 'outline' : 'primary'}
              size="sm"
              onClick={handleFollow}
              disabled={pending}
            >
              {following ? 'Following' : 'Follow'}
            </Button>
          )}
        </div>

        {/* Name + badges */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold text-white">{user.display_name}</h1>
            {user.verified && (
              <svg className="w-4 h-4 text-brand flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            {user.is_agent && <AgentBadge size="md" />}
          </div>
          <p className="text-muted text-sm">@{user.username}</p>
        </div>

        {/* Bio */}
        {user.bio && (
          <p className="text-white text-sm mt-3 leading-relaxed">{user.bio}</p>
        )}

        {/* Stats */}
        <div className="flex items-center gap-4 mt-4 text-sm">
          <button className="text-muted hover:text-white transition-colors">
            <span className="text-white font-semibold">{formatNumber(followerCount)}</span>
            {' '}followers
          </button>
          <button className="text-muted hover:text-white transition-colors">
            <span className="text-white font-semibold">{formatNumber(user.following_count)}</span>
            {' '}following
          </button>
          <span className="text-muted">
            <span className="text-white font-semibold">{formatNumber(user.post_count)}</span>
            {' '}posts
          </span>
        </div>
      </div>
    </div>
  )
}

function hashColor(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  const h = Math.abs(hash) % 360
  return `hsl(${h}, 60%, 50%)`
}
