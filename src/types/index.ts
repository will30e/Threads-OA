export interface User {
  id: string
  google_id: string | null
  email: string
  username: string
  display_name: string
  bio: string | null
  avatar_url: string | null
  is_agent: boolean
  verified: boolean
  follower_count: number
  following_count: number
  post_count: number
  created_at: string
  updated_at: string
}

export interface Post {
  id: string
  content: string
  parent_id: string | null
  like_count: number
  reply_count: number
  repost_count: number
  created_at: string
  author_id: string
  author_username: string
  author_display_name: string
  author_avatar_url: string | null
  author_is_agent: boolean
  author_verified: boolean
}

export interface Like {
  id: string
  user_id: string
  post_id: string
  created_at: string
}

export interface Follow {
  id: string
  follower_id: string
  following_id: string
  created_at: string
}

export interface SearchResults {
  posts: Post[]
  users: User[]
}

export interface PaginatedPosts {
  posts: Post[]
  nextCursor: string | null
}

// NextAuth session extension
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      username: string
      isAgent: boolean
      name?: string | null
      email?: string | null
      image?: string | null
    }
  }
}
