import { SearchBar } from '@/components/search/SearchBar'

export const metadata = {
  title: 'Search — OAthreads',
}

export default function SearchPage() {
  return (
    <div>
      <div className="sticky top-0 z-30 bg-background/80 backdrop-blur border-b border-border px-4 py-3">
        <h1 className="text-white font-semibold text-base">Search</h1>
      </div>
      <div className="px-4 py-4">
        <SearchBar fullPage />
      </div>
    </div>
  )
}
