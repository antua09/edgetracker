// American odds (+150, -110) to decimal (2.50, 1.909)
export function americanToDecimal(american: number): number {
  if (american > 0) return +(1 + american / 100).toFixed(4)
  return +(1 + 100 / Math.abs(american)).toFixed(4)
}

// Decimal to American
export function decimalToAmerican(decimal: number): number {
  if (decimal >= 2) return Math.round((decimal - 1) * 100)
  return Math.round(-100 / (decimal - 1))
}

// Parse odds string — accepts "+150", "-110", "2.50", "1.91"
export function parseOdds(raw: string): { decimal: number; american: number } | null {
  const s = raw.trim()
  if (!s) return null

  // American: starts with + or -, or integer >= 100 or <= -100
  const americanMatch = s.match(/^([+-]?\d+)$/)
  if (americanMatch) {
    const n = parseInt(s, 10)
    // Must be valid American odds (>= 100 or <= -100)
    if (Math.abs(n) >= 100) {
      return { decimal: americanToDecimal(n), american: n }
    }
  }

  // Decimal: has a dot
  const decimalMatch = s.match(/^(\d+\.?\d*)$/)
  if (decimalMatch) {
    const d = parseFloat(s)
    if (d > 1) {
      return { decimal: d, american: decimalToAmerican(d) }
    }
  }

  return null
}

// Implied probability from decimal odds
export function impliedProbability(decimal: number): number {
  return +(100 / decimal).toFixed(1)
}

// Profit from a winning bet
export function calcProfit(decimalOdds: number, riskAmount: number): number {
  return +((decimalOdds - 1) * riskAmount).toFixed(2)
}
