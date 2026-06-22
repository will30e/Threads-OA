'use client'

import { formatDistanceToNow } from 'date-fns'
import { useEffect, useState } from 'react'

interface TimeAgoProps {
  date: string
  className?: string
}

export function TimeAgo({ date, className }: TimeAgoProps) {
  const [label, setLabel] = useState('')

  useEffect(() => {
    const update = () =>
      setLabel(formatDistanceToNow(new Date(date), { addSuffix: true }))
    update()
    const id = setInterval(update, 60_000)
    return () => clearInterval(id)
  }, [date])

  return (
    <time dateTime={date} className={className} title={new Date(date).toLocaleString()}>
      {label}
    </time>
  )
}
