'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useStore } from '@/lib/store'
import { BarChart2, Home, PlusCircle, Clock, Settings, User, ChevronDown, Check } from 'lucide-react'

const links = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/add', label: 'Add Bet', icon: PlusCircle },
  { href: '/history', label: 'History', icon: Clock },
  { href: '/settings', label: 'Settings', icon: Settings },
]

function ProfileSwitcher() {
  const { profiles, activeProfileId, switchProfile } = useStore()
  const [open, setOpen] = useState(false)
  const active = profiles.find((p) => p.id === activeProfileId)

  return (
    <div className="relative px-3 pb-1">
      <button
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-mono text-[#6b7280] hover:text-[#e8e8f0] hover:bg-[#1e1e2e] transition-colors"
      >
        <User className="w-4 h-4 shrink-0" />
        <span className="flex-1 text-left truncate">{active?.name ?? 'Profile'}</span>
        <ChevronDown className="w-3 h-3 shrink-0" />
      </button>

      {open && (
        <div className="absolute bottom-full left-3 right-3 mb-1 bg-[#111118] border border-[#1e1e2e] rounded-lg overflow-hidden z-50 shadow-lg">
          {profiles.map((p) => (
            <button
              key={p.id}
              onMouseDown={() => switchProfile(p.id)}
              className={cn(
                'flex items-center gap-2 w-full px-3 py-2 text-sm font-mono transition-colors',
                p.id === activeProfileId
                  ? 'text-[#2ecc71] bg-[#2ecc71]/10'
                  : 'text-[#6b7280] hover:text-[#e8e8f0] hover:bg-[#1e1e2e]'
              )}
            >
              {p.id === activeProfileId ? (
                <Check className="w-3 h-3 shrink-0" />
              ) : (
                <span className="w-3 shrink-0" />
              )}
              <span className="truncate">{p.name}</span>
            </button>
          ))}
          <div className="border-t border-[#1e1e2e]">
            <Link
              href="/settings"
              onMouseDown={() => setOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-xs font-mono text-[#3a3a4e] hover:text-[#6b7280] hover:bg-[#1e1e2e] transition-colors"
            >
              Manage profiles →
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Navbar() {
  const pathname = usePathname()
  const { profiles, activeProfileId } = useStore()
  const activeName = profiles.find((p) => p.id === activeProfileId)?.name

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
        <div className="border-t border-[#1e1e2e] pt-2 pb-1">
          {profiles.length > 0 && <ProfileSwitcher />}
          <p className="text-[10px] text-[#3a3a4e] uppercase tracking-widest px-5 py-3">v1.0.0</p>
        </div>
      </aside>

      {/* Mobile: active profile indicator */}
      {profiles.length > 1 && (
        <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-[#111118] border-b border-[#1e1e2e] px-4 py-1.5 flex items-center gap-1.5">
          <User className="w-3 h-3 text-[#3a3a4e]" />
          <span className="text-[10px] font-mono text-[#3a3a4e] uppercase tracking-widest">
            {activeName}
          </span>
        </div>
      )}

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
