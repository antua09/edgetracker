'use client'

import { useState } from 'react'
import { useStore, unitSize, totalPnl, winRate, roi } from '@/lib/store'
import { formatCurrency, formatPct } from '@/lib/utils'
import { calcProfit } from '@/lib/odds'
import BetCard from '@/components/BetCard'
import { Card } from '@/components/ui/card'
import StatsCard from '@/components/StatsCard'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import Link from 'next/link'
import { PlusCircle } from 'lucide-react'

const SPORT_OPTIONS = [
  { value: 'all', label: 'All Sports' },
  { value: 'NBA', label: 'NBA' },
  { value: 'MLB', label: 'MLB' },
  { value: 'Soccer', label: 'Soccer' },
  { value: 'NFL', label: 'NFL' },
  { value: 'Other', label: 'Other' },
]

const RESULT_OPTIONS = [
  { value: 'all', label: 'All Results' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Won', label: 'Won' },
  { value: 'Lost', label: 'Lost' },
  { value: 'Push', label: 'Push' },
]

export default function HistoryPage() {
  const { bets, config, deleteBet } = useStore()
  const unit = unitSize(config)
  const [sportFilter, setSportFilter] = useState('all')
  const [resultFilter, setResultFilter] = useState('all')
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const filtered = bets.filter((b) => {
    if (sportFilter !== 'all' && b.sport !== sportFilter) return false
    if (resultFilter !== 'all' && b.result !== resultFilter) return false
    return true
  })

  // Monthly summary
  const monthlyMap: Record<string, { won: number; lost: number; pnl: number }> = {}
  bets
    .filter((b) => b.result !== 'Pending')
    .forEach((b) => {
      const month = b.date.slice(0, 7) // YYYY-MM
      if (!monthlyMap[month]) monthlyMap[month] = { won: 0, lost: 0, pnl: 0 }
      if (b.result === 'Won') {
        monthlyMap[month].won++
        monthlyMap[month].pnl += calcProfit(b.decimalOdds, b.units * unit)
      } else if (b.result === 'Lost') {
        monthlyMap[month].lost++
        monthlyMap[month].pnl -= b.units * unit
      }
    })
  const months = Object.entries(monthlyMap).sort((a, b) => b[0].localeCompare(a[0]))

  const settled = bets.filter((b) => b.result !== 'Pending')
  const wr = winRate(bets)
  const roiVal = roi(bets, config)
  const pnl = totalPnl(bets, config)

  return (
    <div className="page-enter space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl tracking-widest text-[#e8e8f0]">HISTORY</h1>
          <p className="text-xs text-[#6b7280] font-mono mt-0.5">{bets.length} total bets</p>
        </div>
        <Link href="/add">
          <Button variant="primary" size="md">
            <PlusCircle className="w-4 h-4" /> New
          </Button>
        </Link>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatsCard
          label="Total Bets"
          value={String(bets.length)}
          sub={`${settled.length} settled`}
        />
        <StatsCard
          label="Win Rate"
          value={`${wr}%`}
          sub={`${settled.filter((b) => b.result === 'Won').length}W / ${settled.filter((b) => b.result === 'Lost').length}L`}
          trend={wr >= 50 ? 'up' : wr > 0 ? 'down' : 'neutral'}
        />
        <StatsCard
          label="ROI"
          value={formatPct(roiVal)}
          trend={roiVal > 0 ? 'up' : roiVal < 0 ? 'down' : 'neutral'}
        />
        <StatsCard
          label="Total P&L"
          value={`${pnl >= 0 ? '+' : ''}${formatCurrency(pnl)}`}
          trend={pnl > 0 ? 'up' : pnl < 0 ? 'down' : 'neutral'}
        />
      </div>

      {/* Monthly summary */}
      {months.length > 0 && (
        <Card>
          <p className="text-[10px] uppercase tracking-widest text-[#6b7280] mb-3">
            Monthly Performance
          </p>
          <div className="space-y-2">
            {months.map(([month, data]) => {
              const total = data.won + data.lost
              const wr = total ? +((data.won / total) * 100).toFixed(1) : 0
              return (
                <div
                  key={month}
                  className="flex items-center justify-between py-2 border-b border-[#1e1e2e] last:border-0"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-mono text-[#e8e8f0]">
                      {new Date(month + '-01').toLocaleDateString('en-US', {
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="text-xs text-[#6b7280]">
                      {data.won}W / {data.lost}L ({wr}%)
                    </span>
                  </div>
                  <span
                    className={`text-sm font-mono font-medium ${data.pnl >= 0 ? 'text-[#2ecc71]' : 'text-[#e74c3c]'}`}
                  >
                    {data.pnl >= 0 ? '+' : ''}
                    {formatCurrency(data.pnl)}
                  </span>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* Filters */}
      <div className="flex gap-3">
        <Select
          id="sport-filter"
          options={SPORT_OPTIONS}
          value={sportFilter}
          onChange={(e) => setSportFilter(e.target.value)}
          className="flex-1"
        />
        <Select
          id="result-filter"
          options={RESULT_OPTIONS}
          value={resultFilter}
          onChange={(e) => setResultFilter(e.target.value)}
          className="flex-1"
        />
      </div>

      {/* Bet list */}
      {filtered.length === 0 ? (
        <Card className="text-center py-12">
          {bets.length === 0 ? (
            <>
              <p className="text-[#3a3a4e] font-mono text-sm">No bets yet</p>
              <Link href="/add" className="text-[#2ecc71] text-xs hover:underline mt-1 block">
                Add your first bet →
              </Link>
            </>
          ) : (
            <p className="text-[#3a3a4e] font-mono text-sm">No bets match your filters</p>
          )}
        </Card>
      ) : (
        <div className="space-y-2">
          <p className="text-[10px] uppercase tracking-widest text-[#6b7280]">
            {filtered.length} bet{filtered.length !== 1 ? 's' : ''}
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {filtered.map((bet) => (
              <div key={bet.id}>
                {confirmDelete === bet.id ? (
                  <Card className="border-[#e74c3c]/30 bg-[#e74c3c]/5">
                    <p className="text-sm text-[#e8e8f0] font-mono mb-3">Delete this bet?</p>
                    <div className="flex gap-2">
                      <Button
                        variant="danger"
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          deleteBet(bet.id)
                          setConfirmDelete(null)
                        }}
                      >
                        Yes, Delete
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="flex-1"
                        onClick={() => setConfirmDelete(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </Card>
                ) : (
                  <BetCard
                    bet={bet}
                    unitDollar={unit}
                    showActions={bet.result === 'Pending'}
                    showEdit
                    onDelete={() => setConfirmDelete(bet.id)}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
