'use client'

import { Bet } from '@/lib/types'
import { Badge, resultVariant } from './ui/badge'
import { Button } from './ui/button'
import { useStore } from '@/lib/store'
import { formatCurrency } from '@/lib/utils'
import { calcProfit, decimalToAmerican } from '@/lib/odds'
import { Check, X, Minus, Trash2, Pencil } from 'lucide-react'
import Link from 'next/link'

interface BetCardProps {
  bet: Bet
  unitDollar: number
  showActions?: boolean
  showEdit?: boolean
  onDelete?: () => void
}

export default function BetCard({
  bet,
  unitDollar,
  showActions = false,
  showEdit = false,
  onDelete,
}: BetCardProps) {
  const updateBet = useStore((s) => s.updateBet)
  const risk = bet.units * unitDollar
  const profit = calcProfit(bet.decimalOdds, risk)
  const americanOdds = decimalToAmerican(bet.decimalOdds)
  const oddsDisplay = americanOdds > 0 ? `+${americanOdds}` : `${americanOdds}`

  return (
    <div className="rounded-xl border border-[#1e1e2e] bg-[#111118] p-4 space-y-3 transition-colors hover:border-[#2a2a3e]">
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-[#e8e8f0] font-mono truncate font-medium">{bet.pick}</p>
          <p className="text-xs text-[#6b7280] mt-0.5">{bet.date}</p>
        </div>
        <Badge variant={resultVariant(bet.result)}>{bet.result}</Badge>
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap gap-2">
        <Badge variant="neutral">{bet.sport}</Badge>
        <Badge variant="neutral">{bet.type}</Badge>
        <Badge variant="blue">{oddsDisplay}</Badge>
        <Badge variant="neutral">{bet.units}u</Badge>
      </div>

      {/* P&L row */}
      <div className="flex items-center gap-4 text-xs font-mono border-t border-[#1e1e2e] pt-3">
        <div>
          <span className="text-[#6b7280]">Risk </span>
          <span className="text-[#e8e8f0]">{formatCurrency(risk)}</span>
        </div>
        <div>
          <span className="text-[#6b7280]">Win </span>
          <span className="text-[#2ecc71]">{formatCurrency(profit)}</span>
        </div>
        {bet.result !== 'Pending' && (
          <div className="ml-auto">
            <span
              className={
                bet.result === 'Won'
                  ? 'text-[#2ecc71]'
                  : bet.result === 'Lost'
                    ? 'text-[#e74c3c]'
                    : 'text-[#f39c12]'
              }
            >
              {bet.result === 'Won'
                ? `+${formatCurrency(profit)}`
                : bet.result === 'Lost'
                  ? `-${formatCurrency(risk)}`
                  : 'PUSH'}
            </span>
          </div>
        )}
      </div>

      {/* Notes */}
      {bet.notes && (
        <p className="text-xs text-[#6b7280] italic border-t border-[#1e1e2e] pt-2">
          &ldquo;{bet.notes}&rdquo;
        </p>
      )}

      {/* Quick result buttons */}
      {showActions && bet.result === 'Pending' && (
        <div className="flex gap-2 border-t border-[#1e1e2e] pt-3">
          <Button
            variant="green"
            size="sm"
            onClick={() => updateBet(bet.id, { result: 'Won' })}
            className="flex-1"
          >
            <Check className="w-3 h-3" /> Won
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => updateBet(bet.id, { result: 'Lost' })}
            className="flex-1"
          >
            <X className="w-3 h-3" /> Lost
          </Button>
          <Button
            variant="amber"
            size="sm"
            onClick={() => updateBet(bet.id, { result: 'Push' })}
            className="flex-1"
          >
            <Minus className="w-3 h-3" /> Push
          </Button>
        </div>
      )}

      {/* Edit/delete */}
      {showEdit && (
        <div className="flex gap-2 border-t border-[#1e1e2e] pt-3">
          <Link href={`/edit?id=${bet.id}`} className="flex-1">
            <Button variant="secondary" size="sm" className="w-full">
              <Pencil className="w-3 h-3" /> Edit
            </Button>
          </Link>
          {onDelete && (
            <Button variant="danger" size="sm" onClick={onDelete}>
              <Trash2 className="w-3 h-3" />
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
