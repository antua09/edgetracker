'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Bet, Config, Profile } from './types'

const DEFAULT_CONFIG: Config = { initialBankroll: 1000, unitPct: 2 }
const DEFAULT_PROFILE_ID = 'default'

interface Store {
  bets: Bet[]
  config: Config
  profiles: Profile[]
  activeProfileId: string

  addBet: (bet: Bet) => void
  updateBet: (id: string, updates: Partial<Bet>) => void
  deleteBet: (id: string) => void
  setConfig: (config: Partial<Config>) => void

  createProfile: (name: string) => void
  switchProfile: (id: string) => void
  deleteProfile: (id: string) => void
  renameProfile: (id: string, name: string) => void
}

function sync(profiles: Profile[], activeId: string, bets: Bet[], config: Config): Profile[] {
  return profiles.map((p) => (p.id === activeId ? { ...p, bets, config } : p))
}

export const useStore = create<Store>()(
  persist(
    (set) => ({
      bets: [],
      config: DEFAULT_CONFIG,
      profiles: [{ id: DEFAULT_PROFILE_ID, name: 'Main', bets: [], config: DEFAULT_CONFIG }],
      activeProfileId: DEFAULT_PROFILE_ID,

      addBet: (bet) =>
        set((s) => {
          const bets = [bet, ...s.bets]
          return { bets, profiles: sync(s.profiles, s.activeProfileId, bets, s.config) }
        }),

      updateBet: (id, updates) =>
        set((s) => {
          const bets = s.bets.map((b) => (b.id === id ? { ...b, ...updates } : b))
          return { bets, profiles: sync(s.profiles, s.activeProfileId, bets, s.config) }
        }),

      deleteBet: (id) =>
        set((s) => {
          const bets = s.bets.filter((b) => b.id !== id)
          return { bets, profiles: sync(s.profiles, s.activeProfileId, bets, s.config) }
        }),

      setConfig: (config) =>
        set((s) => {
          const newConfig = { ...s.config, ...config }
          return { config: newConfig, profiles: sync(s.profiles, s.activeProfileId, s.bets, newConfig) }
        }),

      createProfile: (name) => {
        const id = crypto.randomUUID()
        const profile: Profile = { id, name, bets: [], config: DEFAULT_CONFIG }
        set((s) => ({
          profiles: [...s.profiles, profile],
          bets: [],
          config: DEFAULT_CONFIG,
          activeProfileId: id,
        }))
      },

      switchProfile: (id) =>
        set((s) => {
          const profile = s.profiles.find((p) => p.id === id)
          if (!profile) return s
          return { bets: profile.bets, config: profile.config, activeProfileId: id }
        }),

      deleteProfile: (id) =>
        set((s) => {
          if (s.profiles.length === 1) return s
          const profiles = s.profiles.filter((p) => p.id !== id)
          if (s.activeProfileId !== id) return { profiles }
          const next = profiles[0]
          return { profiles, bets: next.bets, config: next.config, activeProfileId: next.id }
        }),

      renameProfile: (id, name) =>
        set((s) => ({
          profiles: s.profiles.map((p) => (p.id === id ? { ...p, name } : p)),
        })),
    }),
    {
      name: 'edgetracker-store',
      version: 1,
      migrate: (state: any, version) => {
        if (version === 0) {
          const bets = state.bets || []
          const config = state.config || DEFAULT_CONFIG
          return {
            ...state,
            profiles: [{ id: DEFAULT_PROFILE_ID, name: 'Main', bets, config }],
            activeProfileId: DEFAULT_PROFILE_ID,
          }
        }
        return state
      },
    }
  )
)

// Pure selectors — components pass bets/config from useStore()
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
