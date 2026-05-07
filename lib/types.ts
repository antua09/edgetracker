export interface Bet {
  id: string
  sport: 'NBA' | 'MLB' | 'Soccer' | 'NFL' | 'Other'
  type: 'Moneyline' | 'Spread' | 'Total' | 'Prop'
  pick: string
  odds: string
  decimalOdds: number
  units: number
  result: 'Pending' | 'Won' | 'Lost' | 'Push'
  date: string
  notes: string
  createdAt: number
}

export interface Config {
  initialBankroll: number
  unitPct: number
  currentBankrollOverride?: number
}

export interface Profile {
  id: string
  name: string
  bets: Bet[]
  config: Config
}

export interface BankrollSnapshot {
  date: string
  bankroll: number
}
