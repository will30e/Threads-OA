import { Sidebar } from './Sidebar'
import { BottomNav } from './BottomNav'

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      {/* Main content: offset on desktop to account for fixed sidebar */}
      <main className="lg:ml-16 pb-20 lg:pb-0">
        <div className="max-w-2xl mx-auto">
          {children}
        </div>
      </main>
      <BottomNav />
    </div>
  )
}
