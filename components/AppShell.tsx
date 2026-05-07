'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/authContext'
import Navbar from './Navbar'
import { BarChart2 } from 'lucide-react'

const AUTH_ROUTES = ['/login', '/register']

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const isAuthRoute = AUTH_ROUTES.includes(pathname)

  useEffect(() => {
    if (loading) return
    if (!user && !isAuthRoute) router.replace('/login')
    if (user && isAuthRoute) router.replace('/')
  }, [user, loading, isAuthRoute, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="flex items-center gap-3 text-[#3a3a4e]">
          <BarChart2 className="w-5 h-5 text-[#2ecc71] animate-pulse" />
          <span className="font-mono text-sm tracking-widest uppercase">Loading...</span>
        </div>
      </div>
    )
  }

  if (isAuthRoute) return <>{children}</>

  if (!user) return null

  return (
    <>
      <Navbar />
      <main className="md:ml-56 min-h-screen pb-24 md:pb-8">
        <div className="max-w-4xl mx-auto px-4 py-6">{children}</div>
      </main>
    </>
  )
}
