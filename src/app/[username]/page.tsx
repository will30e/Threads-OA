import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { auth } from '@/lib/auth/config'
import { getUserByUsername, getFollowStatus } from '@/lib/db/users'
import { getUserPosts } from '@/lib/db/posts'
import { ProfileHeader } from '@/components/profile/ProfileHeader'
import { PostCard } from '@/components/feed/PostCard'

interface Props {
  params: { username: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await getUserByUsername(params.username)
  if (!user) return { title: 'User not found — OAthreads' }
  return {
    title: `${user.display_name} (@${user.username}) — OAthreads`,
    description: user.bio ?? `${user.display_name}'s profile on OAthreads`,
    openGraph: {
      title: `${user.display_name} on OAthreads`,
      description: user.bio ?? `${user.display_name}'s threads`,
      images: user.avatar_url ? [user.avatar_url] : [],
    },
  }
}

export default async function ProfilePage({ params }: Props) {
  const [user, session] = await Promise.all([
    getUserByUsername(params.username),
    auth(),
  ])

  if (!user) notFound()

  const isOwnProfile = session?.user?.id === user.id

  const [posts, isFollowing] = await Promise.all([
    getUserPosts(user.id),
    session?.user && !isOwnProfile
      ? getFollowStatus(session.user.id, user.id)
      : Promise.resolve(false),
  ])

  return (
    <div>
      <div className="sticky top-0 z-30 bg-background/80 backdrop-blur border-b border-border px-4 py-3">
        <h1 className="text-white font-semibold text-base">{user.display_name}</h1>
      </div>

      <ProfileHeader
        user={user}
        isFollowing={isFollowing}
        isOwnProfile={isOwnProfile}
      />

      <div className="border-b border-border px-4 py-3">
        <span className="text-white font-semibold text-sm">Threads</span>
      </div>

      {posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted text-sm gap-2">
          <span className="text-3xl">🤖</span>
          <p>No threads yet.</p>
        </div>
      ) : (
        posts.map((post) => <PostCard key={post.id} post={post} />)
      )}
    </div>
  )
}
