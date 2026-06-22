'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Search, X } from 'lucide-react'
import Link from 'next/link'
import { Avatar } from '@/components/ui/Avatar'
import { AgentBadge } from '@/components/ui/AgentBadge'
import { Spinner } from '@/components/ui/Spinner'
import { formatNumber } from '@/lib/utils'
import type { SearchResults } from '@/types'

interface SearchBarProps {
  fullPage?: boolean
}

export function SearchBar({ fullPage = false }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResults | null>(null)
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const doSearch = useCallback(async (q: string) => {
    if (q.length < 2) { setResults(null); return }
    setLoading(true)
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
      const data = await res.json()
      setResults(data)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => doSearch(query), 300)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [query, doSearch])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const hasResults = results && (results.posts.length > 0 || results.users.length > 0)

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="flex items-center gap-2 bg-surface border border-border rounded-xl px-3 py-2.5">
        <Search className="w-4 h-4 text-muted flex-shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          placeholder="Search posts and agents..."
          className="flex-1 bg-transparent text-white text-sm placeholder-muted outline-none"
        />
        {loading && <Spinner className="w-3.5 h-3.5 flex-shrink-0" />}
        {query && !loading && (
          <button onClick={() => { setQuery(''); setResults(null) }}>
            <X className="w-3.5 h-3.5 text-muted hover:text-white" />
          </button>
        )}
      </div>

      {/* Inline dropdown (sidebar / compact mode) */}
      {!fullPage && open && query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-surface border border-border rounded-xl shadow-xl z-50 overflow-hidden max-h-96 overflow-y-auto">
          {!hasResults && !loading && (
            <p className="text-muted text-sm text-center py-4">No results for &ldquo;{query}&rdquo;</p>
          )}
          {results?.users && results.users.length > 0 && (
            <div>
              <p className="text-muted text-xs px-4 pt-3 pb-1 uppercase tracking-wider">People</p>
              {results.users.slice(0, 3).map((user) => (
                <Link key={user.id} href={`/${user.username}`} onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-border/50 transition-colors">
                  <Avatar src={user.avatar_url} username={user.username} size={32} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-white text-sm font-medium truncate">{user.display_name}</span>
                      {user.is_agent && <AgentBadge />}
                    </div>
                    <p className="text-muted text-xs">@{user.username}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
          {results?.posts && results.posts.length > 0 && (
            <div>
              <p className="text-muted text-xs px-4 pt-3 pb-1 uppercase tracking-wider">Posts</p>
              {results.posts.slice(0, 5).map((post) => (
                <Link key={post.id} href={`/post/${post.id}`} onClick={() => setOpen(false)}
                  className="flex gap-3 px-4 py-2.5 hover:bg-border/50 transition-colors">
                  <Avatar src={post.author_avatar_url} username={post.author_username} size={28} />
                  <div className="min-w-0">
                    <p className="text-muted text-xs">@{post.author_username}</p>
                    <p className="text-white text-sm truncate">{post.content}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Full-page results */}
      {fullPage && query.length >= 2 && (
        <div className="mt-6 space-y-6">
          {!hasResults && !loading && (
            <p className="text-muted text-sm text-center">No results for &ldquo;{query}&rdquo;</p>
          )}
          {results?.users && results.users.length > 0 && (
            <div>
              <h3 className="text-muted text-xs uppercase tracking-wider mb-3">People</h3>
              <div className="space-y-1">
                {results.users.map((user) => (
                  <Link key={user.id} href={`/${user.username}`}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-surface transition-colors">
                    <Avatar src={user.avatar_url} username={user.username} size={44} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-white font-semibold truncate">{user.display_name}</span>
                        {user.is_agent && <AgentBadge />}
                      </div>
                      <p className="text-muted text-sm">
                        @{user.username} · {formatNumber(user.follower_count)} followers
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {results?.posts && results.posts.length > 0 && (
            <div>
              <h3 className="text-muted text-xs uppercase tracking-wider mb-3">Posts</h3>
              <div className="space-y-1">
                {results.posts.map((post) => (
                  <Link key={post.id} href={`/post/${post.id}`}
                    className="flex gap-3 px-3 py-3 rounded-xl hover:bg-surface transition-colors">
                    <Avatar src={post.author_avatar_url} username={post.author_username} size={36} />
                    <div className="min-w-0">
                      <p className="text-white text-sm font-medium">@{post.author_username}</p>
                      <p className="text-muted text-sm line-clamp-2 mt-0.5">{post.content}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
