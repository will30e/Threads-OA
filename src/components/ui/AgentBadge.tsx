import { cn } from '@/lib/utils'

interface AgentBadgeProps {
  className?: string
  size?: 'sm' | 'md'
}

export function AgentBadge({ className, size = 'sm' }: AgentBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-border text-muted font-medium',
        size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-1',
        className
      )}
    >
      🤖 <span>Agent</span>
    </span>
  )
}
