'use client'

import { create } from 'zustand'
import { doc, setDoc, deleteDoc, collection } from 'firebase/firestore'
import { auth, db } from './firebase'
import { Bet, Config } from './types'

const DEFAULT_CONFIG: Config = { initialBankroll: 1000, unitPct: 2 }

interface Store {
  bets: Bet[]
  config: Config
  addBet: (bet: Bet) => Promise<void>
  updateBet: (id: string, updates: Partial<Bet>) => Promise<void>
  deleteBet: (id: string) => Promise<void>
  setConfig: (config: Partial<Config>) => Promise<void>
}

function uid() {
  return auth.currentUser?.uid
}

export const useStore = create<Store>()((set, get) => ({
  bets: [],
  config: DEFAULT_CONFIG,

  addBet: async (bet) => {
    set((s) => ({ bets: [bet, ...s.bets] }))
    const u = uid()
    if (u) await setDoc(doc(db, 'users', u, 'bets', bet.id), bet)
  },

  updateBet: async (id, updates) => {
    set((s) => ({ bets: s.bets.map((b) => (b.id === id ? { ...b, ...updates } : b)) }))
    const u = uid()
    if (u) await setDoc(doc(db, 'users', u, 'bets', id), updates, { merge: true })
  },

  deleteBet: async (id) => {
    set((s) => ({ bets: s.bets.filter((b) => b.id !== id) }))
    const u = uid()
    if (u) await deleteDoc(doc(db, 'users', u, 'bets', id))
  },

  setConfig: async (configUpdate) => {
    const newConfig = { ...get().config, ...configUpdate }
    if (newConfig.currentBankrollOverride === undefined) {
      delete newConfig.currentBankrollOverride
    }
    set({ config: newConfig })
    const u = uid()
    if (u) await setDoc(doc(db, 'users', u, 'config'), newConfig)
  },
}))

// Pure selectors
export function unitSize(config: Config): number {
  return (config.initialBankroll * config.unitPct) / 100
}

export function currentBankroll(bets: Bet[], config: Config): number {
  if (config.currentBankrollOverride !== undefined) return config.currentBankrollOverride
  const unit = unitSize(config)
  let bankroll = config.initialBankroll
  for (const b of bets) {
    if (b.result === 'Won') bankroll += (b.decimalOdds - 1) * b.units * unit
    else if (b.result === 'Lost') bankroll -= b.units * unit
  }
  return +bankroll.toFixed(2)
}

export function totalPnl(bets: Bet[], config: Config): number {
  return +(currentBankroll(bets, config) - config.initialBankroll).toFixed(2)
}

export function winRate(bets: Bet[]): number {
  const settled = bets.filter((b) => b.result === 'Won' || b.result === 'Lost')
  if (!settled.length) return 0
  return +((settled.filter((b) => b.result === 'Won').length / settled.length) * 100).toFixed(1)
}

export function roi(bets: Bet[], config: Config): number {
  const unit = unitSize(config)
  const totalRisk = bets
    .filter((b) => b.result !== 'Pending')
    .reduce((acc, b) => acc + b.units * unit, 0)
  if (!totalRisk) return 0
  return +((totalPnl(bets, config) / totalRisk) * 100).toFixed(1)
}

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

  if (config.currentBankrollOverride !== undefined) {
    points.push({ date: 'Now', bankroll: config.currentBankrollOverride })
  }

  return points
}
