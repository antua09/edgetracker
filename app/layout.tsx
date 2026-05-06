import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'

export const metadata: Metadata = {
  title: 'EdgeTracker',
  description: 'Professional sports betting tracker',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#0a0a0f] text-[#e8e8f0]">
        <Navbar />
        {/* Desktop: offset for sidebar */}
        <main className="md:ml-56 min-h-screen pb-24 md:pb-8">
          <div className="max-w-4xl mx-auto px-4 py-6">{children}</div>
        </main>
      </body>
    </html>
  )
}
