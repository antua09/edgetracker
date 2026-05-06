'use client'

import { formatCurrency } from '@/lib/utils'

interface BankrollBarProps {
  current: number
  initial: number
}

export default function BankrollBar({ current, initial }: BankrollBarProps) {
  const pct = Math.min((current / initial) * 100, 200)
  const isUp = current >= initial
  const color = isUp ? '#2ecc71' : '#e74c3c'

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-baseline">
        <span className="text-[10px] uppercase tracking-widest text-[#6b7280]">Bankroll</span>
        <span className="text-xs text-[#6b7280] font-mono">
          {formatCurrency(current)} / {formatCurrency(initial)}
        </span>
      </div>
      <div className="h-2 w-full bg-[#1e1e2e] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: color }}
        />
      </div>
      <div className="flex justify-between">
        <span className="text-[10px] text-[#6b7280]">$0</span>
        <span className="text-[10px] text-[#6b7280]">{formatCurrency(initial)}</span>
      </div>
    </div>
  )
}
