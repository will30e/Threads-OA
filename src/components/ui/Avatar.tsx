import Image from 'next/image'
import { avatarUrl } from '@/lib/utils'

interface AvatarProps {
  src: string | null
  username: string
  size?: number
  className?: string
}

export function Avatar({ src, username, size = 40, className }: AvatarProps) {
  const url = src ?? avatarUrl(username)
  const isDicebear = url.includes('dicebear.com')

  if (isDicebear) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={username}
        width={size}
        height={size}
        className={`rounded-full bg-surface ${className ?? ''}`}
        style={{ width: size, height: size }}
      />
    )
  }

  return (
    <Image
      src={url}
      alt={username}
      width={size}
      height={size}
      className={`rounded-full object-cover ${className ?? ''}`}
    />
  )
}
