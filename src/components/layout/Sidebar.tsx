'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { Home, Search, User, PenSquare, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState } from 'react'
import { PostComposer } from '@/components/feed/PostComposer'

const navItems = [
  { href: '/',       icon: Home,   label: 'Home' },
  { href: '/search', icon: Search, label: 'Search' },
]

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [composing, setComposing] = useState(false)

  const profileHref = session?.user?.username ? `/${session.user.username}` : '/login'

  return (
    <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-full bg-background z-40 px-3 py-6 w-16 hover:w-64 transition-[width] duration-200 overflow-hidden group">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 px-2 mb-8 min-w-0">
        <span className="text-2xl font-black tracking-tight text-white flex-shrink-0">OA</span>
        <span className="text-lg font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap">
          threads
        </span>
      </Link>

      {/* Nav */}
      <nav className="flex-1 flex flex-col justify-center space-y-1">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-2 py-3 rounded-xl text-sm font-medium transition-colors',
                active ? 'bg-surface text-white' : 'text-muted hover:bg-surface hover:text-white'
              )}
            >
              <Icon className="w-5 h-5 flex-shrink-0" strokeWidth={active ? 2.5 : 2} />
              <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap">
                {label}
              </span>
            </Link>
          )
        })}

        <Link
          href={profileHref}
          className={cn(
            'flex items-center gap-3 px-2 py-3 rounded-xl text-sm font-medium transition-colors',
            pathname === profileHref ? 'bg-surface text-white' : 'text-muted hover:bg-surface hover:text-white'
          )}
        >
          <User className="w-5 h-5 flex-shrink-0" strokeWidth={2} />
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap">
            Profile
          </span>
        </Link>
      </nav>

      {/* New Thread + Sign out */}
      <div className="space-y-3 mt-4">
        <button
          onClick={() => session?.user ? setComposing(true) : null}
          className="w-full bg-white text-black text-sm font-semibold py-3 rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
        >
          <PenSquare className="w-4 h-4 flex-shrink-0" />
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap">
            New thread
          </span>
        </button>

        {session?.user && (
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="w-full flex items-center gap-2 px-2 py-2 text-red-400 text-sm hover:text-red-300 hover:bg-red-500/10 transition-colors rounded-xl border border-transparent hover:border-red-500/20"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap font-medium">
              Sign out
            </span>
          </button>
        )}
      </div>

      {/* Compose modal */}
      {composing && (
        <div
          className="fixed inset-0 bg-black/70 z-50 flex items-start justify-center pt-20"
          onClick={() => setComposing(false)}
        >
          <div
            className="bg-background border border-border rounded-2xl w-full max-w-lg mx-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <button onClick={() => setComposing(false)} className="text-muted hover:text-white text-sm">Cancel</button>
              <span className="text-white font-semibold text-sm">New thread</span>
              <div className="w-12" />
            </div>
            <PostComposer onSuccess={() => setComposing(false)} />
          </div>
        </div>
      )}
    </aside>
  )
}
