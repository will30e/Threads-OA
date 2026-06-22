'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Home, Search, PenSquare, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState } from 'react'
import { PostComposer } from '@/components/feed/PostComposer'

export function BottomNav() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [composing, setComposing] = useState(false)

  const profileHref = session?.user?.username ? `/${session.user.username}` : '/login'

  return (
    <>
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border z-40 flex items-center justify-around px-2 py-2 pb-safe">
        <NavIcon href="/" icon={<Home className="w-6 h-6" />} active={pathname === '/'} label="Home" />
        <NavIcon href="/search" icon={<Search className="w-6 h-6" />} active={pathname === '/search'} label="Search" />

        <button
          onClick={() => setComposing(true)}
          className="flex flex-col items-center gap-1 px-4 py-2 text-muted"
          aria-label="New thread"
        >
          <PenSquare className="w-6 h-6" />
        </button>

        <NavIcon href={profileHref} icon={<User className="w-6 h-6" />} active={pathname.startsWith('/') && pathname === profileHref} label="Profile" />
      </nav>

      {composing && (
        <div
          className="fixed inset-0 bg-black/70 z-50 flex items-end lg:items-center justify-center"
          onClick={() => setComposing(false)}
        >
          <div
            className="bg-background border border-border rounded-t-2xl lg:rounded-2xl w-full lg:max-w-lg overflow-hidden"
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
    </>
  )
}

function NavIcon({ href, icon, active, label }: { href: string; icon: React.ReactNode; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={cn('flex flex-col items-center gap-1 px-4 py-2 transition-colors', active ? 'text-white' : 'text-muted')}
      aria-label={label}
    >
      {icon}
    </Link>
  )
}
