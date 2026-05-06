'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { BarChart2, Home, PlusCircle, Clock, Settings } from 'lucide-react'

const links = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/add', label: 'Add Bet', icon: PlusCircle },
  { href: '/history', label: 'History', icon: Clock },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export default function Navbar() {
  const pathname = usePathname()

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
        <div className="px-5 py-4 border-t border-[#1e1e2e]">
          <p className="text-[10px] text-[#3a3a4e] uppercase tracking-widest">v1.0.0</p>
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
      </nav>
    </>
  )
}
