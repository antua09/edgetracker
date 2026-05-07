'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { signOut } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { useAuth } from '@/lib/authContext'
import { cn } from '@/lib/utils'
import { BarChart2, Home, PlusCircle, Clock, Settings, LogOut } from 'lucide-react'

const links = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/add', label: 'Add Bet', icon: PlusCircle },
  { href: '/history', label: 'History', icon: Clock },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user } = useAuth()

  async function handleLogout() {
    await signOut(auth)
    router.replace('/login')
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 min-h-screen border-r border-[#1e1e2e] bg-[#111118] fixed left-0 top-0 z-40">
        <div className="flex items-center gap-2 px-5 py-5 border-b border-[#1e1e2e]">
          <BarChart2 className="text-[#2ecc71] w-5 h-5" />
          <span className="font-heading text-xl tracking-widest text-[#e8e8f0]">EDGETRACKER</span>
        </div>

        <nav className="flex flex-col gap-1 px-3 py-4 flex-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-colors',
                  active
                    ? 'bg-[#2ecc71]/10 text-[#2ecc71] border border-[#2ecc71]/20'
                    : 'text-[#6b7280] hover:text-[#e8e8f0] hover:bg-[#1e1e2e]'
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="border-t border-[#1e1e2e] px-4 py-4 space-y-3">
          {user && (
            <p className="text-[10px] font-mono text-[#3a3a4e] truncate">{user.email}</p>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-mono text-[#6b7280] hover:text-[#e74c3c] hover:bg-[#e74c3c]/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile bottom bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#111118] border-t border-[#1e1e2e] flex">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex-1 flex flex-col items-center gap-1 py-3 text-[10px] font-mono transition-colors',
                active ? 'text-[#2ecc71]' : 'text-[#6b7280]'
              )}
            >
              <Icon className="w-5 h-5" />
              {label}
            </Link>
          )
        })}
        <button
          onClick={handleLogout}
          className="flex-1 flex flex-col items-center gap-1 py-3 text-[10px] font-mono text-[#6b7280]"
        >
          <LogOut className="w-5 h-5" />
          Out
        </button>
      </nav>
    </>
  )
}
