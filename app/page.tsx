'use client'

import { useStore, currentBankroll, totalPnl, winRate, roi, bankrollHistory, unitSize } from '@/lib/store'
import { formatCurrency, formatPct } from '@/lib/utils'
import StatsCard from '@/components/StatsCard'
import BankrollBar from '@/components/BankrollBar'
import BetCard from '@/components/BetCard'
import BankrollChart from '@/components/BankrollChart'
import { Card } from '@/components/ui/card'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { PlusCircle } from 'lucide-react'

export default function Dashboard() {
  const { bets, config } = useStore()

  const bankroll = currentBankroll(bets, config)
  const pnl = totalPnl(bets, config)
  const wr = winRate(bets)
  const roiVal = roi(bets, config)
  const history = bankrollHistory(bets, config)
  const unit = unitSize(config)
  const pending = bets.filter((b) => b.result === 'Pending')
  const settled = bets.filter((b) => b.result !== 'Pending')

  return (
    <div className="page-enter space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl tracking-widest text-[#e8e8f0]">DASHBOARD</h1>
          <p className="text-xs text-[#6b7280] mt-1 font-mono">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        </div>
        <Link href="/add">
          <Button variant="primary" size="md">
            <PlusCircle className="w-4 h-4" /> New Bet
          </Button>
        </Link>
      </div>

      {/* Bankroll bar */}
      <Card>
        <BankrollBar current={bankroll} initial={config.initialBankroll} />
        <div className="mt-3 flex items-center gap-2">
          <span
            className={`text-2xl font-heading tracking-wider ${pnl >= 0 ? 'text-[#2ecc71]' : 'text-[#e74c3c]'}`}
          >
            {pnl >= 0 ? '+' : ''}
            {formatCurrency(pnl)}
          </span>
          <span className="text-xs text-[#6b7280] font-mono">total P&amp;L</span>
        </div>
      </Card>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatsCard
          label="Win Rate"
          value={`${wr}%`}
          sub={`${settled.filter((b) => b.result === 'Won').length}W / ${settled.filter((b) => b.result === 'Lost').length}L`}
          trend={wr >= 50 ? 'up' : wr > 0 ? 'down' : 'neutral'}
        />
        <StatsCard
          label="ROI"
          value={formatPct(roiVal)}
          sub="on settled bets"
          trend={roiVal > 0 ? 'up' : roiVal < 0 ? 'down' : 'neutral'}
        />
        <StatsCard
          label="Pending"
          value={String(pending.length)}
          sub={`${pending.reduce((a, b) => a + b.units, 0)}u at risk`}
          trend="neutral"
        />
        <StatsCard
          label="Bankroll"
          value={formatCurrency(bankroll)}
          sub={`1u = ${formatCurrency(unit)}`}
          trend={bankroll >= config.initialBankroll ? 'up' : 'down'}
        />
      </div>

      {/* Unit guide */}
      <Card>
        <p className="text-[10px] uppercase tracking-widest text-[#6b7280] mb-3">Unit Guide</p>
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((u) => (
            <div key={u} className="rounded-lg border border-[#1e1e2e] p-3 text-center">
              <p className="text-lg font-heading text-[#e8e8f0]">{u}u</p>
              <p className="text-sm text-[#2ecc71] font-mono">{formatCurrency(u * unit)}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Bankroll chart */}
      <Card>
        <p className="text-[10px] uppercase tracking-widest text-[#6b7280] mb-4">
          Bankroll History
        </p>
        <BankrollChart data={history} />
      </Card>

      {/* Active bets */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-[10px] uppercase tracking-widest text-[#6b7280]">
            Active Bets ({pending.length})
          </p>
          {bets.length > 0 && (
            <Link href="/history" className="text-xs text-[#2ecc71] font-mono hover:underline">
              View all →
            </Link>
          )}
        </div>

        {pending.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-[#3a3a4e] font-mono text-sm">No active bets</p>
            <p className="text-[#3a3a4e] text-xs mt-1">
              <Link href="/add" className="text-[#2ecc71] hover:underline">
                Add your first bet →
              </Link>
            </p>
          </Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {pending.map((bet) => (
              <BetCard key={bet.id} bet={bet} unitDollar={unit} showActions />
            ))}
          </div>
        )}
      </div>

      {/* Recent settled */}
      {settled.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[#6b7280] mb-3">
            Recent Results
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {settled.slice(0, 4).map((bet) => (
              <BetCard key={bet.id} bet={bet} unitDollar={unit} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
