'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Bet, Config } from './types'

interface Store {
  bets: Bet[]
  config: Config
  addBet: (bet: Bet) => void
  updateBet: (id: string, updates: Partial<Bet>) => void
  deleteBet: (id: string) => void
  setConfig: (config: Config) => void
}

export const useStore = create<Store>()(
  persist(
    (set) => ({
      bets: [],
      config: { initialBankroll: 1000, unitPct: 2 },
      addBet: (bet) => set((s) => ({ bets: [bet, ...s.bets] })),
      updateBet: (id, updates) =>
        set((s) => ({
          bets: s.bets.map((b) => (b.id === id ? { ...b, ...updates } : b)),
        })),
      deleteBet: (id) => set((s) => ({ bets: s.bets.filter((b) => b.id !== id) })),
      setConfig: (config) => set({ config }),
    }),
    { name: 'edgetracker-store' }
  )
)

// Derived selectors
export function unitSize(config: Config): number {
  return (config.initialBankroll * config.unitPct) / 100
}

export function currentBankroll(bets: Bet[], config: Config): number {
  const unit = unitSize(config)
  let bankroll = config.initialBankroll
  for (const b of bets) {
    if (b.result === 'Won') bankroll += (b.decimalOdds - 1) * b.units * unit
    else if (b.result === 'Lost') bankroll -= b.units * unit
    // Push: no change
  }
  return +bankroll.toFixed(2)
}

export function totalPnl(bets: Bet[], config: Config): number {
  return +(currentBankroll(bets, config) - config.initialBankroll).toFixed(2)
}

export function winRate(bets: Bet[]): number {
  const settled = bets.filter((b) => b.result === 'Won' || b.result === 'Lost')
  if (!settled.length) return 0
  return +(settled.filter((b) => b.result === 'Won').length / settled.length * 100).toFixed(1)
}

export function roi(bets: Bet[], config: Config): number {
  const unit = unitSize(config)
  const totalRisk = bets
    .filter((b) => b.result !== 'Pending')
    .reduce((acc, b) => acc + b.units * unit, 0)
  if (!totalRisk) return 0
  return +(totalPnl(bets, config) / totalRisk * 100).toFixed(1)
}

// Build bankroll history snapshots
export function bankrollHistory(bets: Bet[], config: Config) {
  const unit = unitSize(config)
  const sorted = [...bets]
    .filter((b) => b.result !== 'Pending')
    .sort((a, b) => a.createdAt - b.createdAt)

  const points: { date: string; bankroll: number }[] = [
    { date: 'Start', bankroll: config.initialBankroll },
  ]
  let running = config.initialBankroll
  for (const b of sorted) {
    if (b.result === 'Won') running += (b.decimalOdds - 1) * b.units * unit
    else if (b.result === 'Lost') running -= b.units * unit
    points.push({ date: b.date, bankroll: +running.toFixed(2) })
  }
  return points
}
