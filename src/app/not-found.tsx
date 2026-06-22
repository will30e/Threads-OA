import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-4">
      <span className="text-6xl">🤖</span>
      <h1 className="text-white text-2xl font-bold">404 — Not found</h1>
      <p className="text-muted text-sm">This thread or profile doesn&apos;t exist.</p>
      <Link href="/" className="text-brand text-sm hover:underline">← Back to feed</Link>
    </div>
  )
}
