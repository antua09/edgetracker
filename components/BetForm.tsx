'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useStore, unitSize } from '@/lib/store'
import { Bet } from '@/lib/types'
import { parseOdds, impliedProbability, calcProfit } from '@/lib/odds'
import { generateId, formatCurrency } from '@/lib/utils'
import { Input } from './ui/input'
import { Select } from './ui/select'
import { Textarea } from './ui/textarea'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

const SPORTS = ['NBA', 'MLB', 'Soccer', 'NFL', 'Other']
const TYPES = ['Moneyline', 'Spread', 'Total', 'Prop']
const RESULTS = ['Pending', 'Won', 'Lost', 'Push']

interface BetFormProps {
  existing?: Bet
}

export default function BetForm({ existing }: BetFormProps) {
  const router = useRouter()
  const { addBet, updateBet, config } = useStore()
  const unit = unitSize(config)

  const [sport, setSport] = useState<Bet['sport']>(existing?.sport ?? 'NBA')
  const [type, setType] = useState<Bet['type']>(existing?.type ?? 'Moneyline')
  const [pick, setPick] = useState(existing?.pick ?? '')
  const [odds, setOdds] = useState(existing?.odds ?? '')
  const [units, setUnits] = useState(String(existing?.units ?? 1))
  const [result, setResult] = useState<Bet['result']>(existing?.result ?? 'Pending')
  const [date, setDate] = useState(existing?.date ?? new Date().toISOString().split('T')[0])
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const parsedOdds = parseOdds(odds)
  const unitsNum = parseInt(units) || 1
  const riskAmt = unitsNum * unit
  const profitAmt = parsedOdds ? calcProfit(parsedOdds.decimal, riskAmt) : null
  const implProb = parsedOdds ? impliedProbability(parsedOdds.decimal) : null
  const americanDisplay =
    parsedOdds ? (parsedOdds.american > 0 ? `+${parsedOdds.american}` : String(parsedOdds.american)) : null

  function validate() {
    const e: Record<string, string> = {}
    if (!pick.trim()) e.pick = 'Pick description is required'
    if (!odds.trim()) e.odds = 'Odds are required'
    else if (!parsedOdds) e.odds = 'Invalid odds format (e.g. -110, +150, 2.50)'
    const u = parseInt(units)
    if (isNaN(u) || u < 1 || u > 3) e.units = 'Units must be 1, 2, or 3'
    return e
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }

    const bet: Bet = {
      id: existing?.id ?? generateId(),
      sport,
      type,
      pick: pick.trim(),
      odds: odds.trim(),
      decimalOdds: parsedOdds!.decimal,
      units: parseInt(units),
      result,
      date,
      notes: notes.trim(),
      createdAt: existing?.createdAt ?? Date.now(),
    }

    if (existing) {
      updateBet(existing.id, bet)
    } else {
      addBet(bet)
    }
    router.push('/')
  }

  return (
    <form onSubmit={handleSubmit} className="page-enter space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/">
          <Button type="button" variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="font-heading text-3xl tracking-widest text-[#e8e8f0]">
            {existing ? 'EDIT BET' : 'NEW BET'}
          </h1>
          <p className="text-xs text-[#6b7280] font-mono mt-0.5">
            1u = {formatCurrency(unit)} · max 3u
          </p>
        </div>
      </div>

      {/* Preview card */}
      {parsedOdds && (
        <Card className="bg-[#0d0d15] border-[#2ecc71]/20">
          <p className="text-[10px] uppercase tracking-widest text-[#6b7280] mb-3">Preview</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm font-mono">
            <div>
              <p className="text-[#6b7280] text-xs mb-0.5">Odds</p>
              <p className="text-[#e8e8f0]">{americanDisplay}</p>
              <p className="text-[10px] text-[#6b7280]">{parsedOdds.decimal.toFixed(3)} dec</p>
            </div>
            <div>
              <p className="text-[#6b7280] text-xs mb-0.5">Implied %</p>
              <p className="text-[#e8e8f0]">{implProb}%</p>
            </div>
            <div>
              <p className="text-[#6b7280] text-xs mb-0.5">Risk</p>
              <p className="text-[#e74c3c]">{formatCurrency(riskAmt)}</p>
            </div>
            <div>
              <p className="text-[#6b7280] text-xs mb-0.5">To Win</p>
              <p className="text-[#2ecc71]">{profitAmt !== null ? formatCurrency(profitAmt) : '—'}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Form fields */}
      <Card className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Select
            id="sport"
            label="Sport"
            value={sport}
            onChange={(e) => setSport(e.target.value as Bet['sport'])}
            options={SPORTS.map((s) => ({ value: s, label: s }))}
          />
          <Select
            id="type"
            label="Bet Type"
            value={type}
            onChange={(e) => setType(e.target.value as Bet['type'])}
            options={TYPES.map((t) => ({ value: t, label: t }))}
          />
        </div>

        <Input
          id="pick"
          label="Pick / Description"
          placeholder="e.g. Lakers -5.5 vs Celtics"
          value={pick}
          onChange={(e) => setPick(e.target.value)}
          error={errors.pick}
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            id="odds"
            label="Odds"
            placeholder="-110 or +150 or 2.50"
            value={odds}
            onChange={(e) => {
              setOdds(e.target.value)
              setErrors((prev) => ({ ...prev, odds: '' }))
            }}
            error={errors.odds}
            hint={parsedOdds ? `= ${parsedOdds.decimal.toFixed(3)} decimal` : undefined}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[#6b7280] uppercase tracking-widest">Units (1–3)</label>
            <div className="flex gap-2">
              {[1, 2, 3].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnits(String(u))}
                  className={`flex-1 rounded-lg border py-2.5 text-sm font-mono transition-colors ${
                    units === String(u)
                      ? 'border-[#2ecc71]/50 bg-[#2ecc71]/10 text-[#2ecc71]'
                      : 'border-[#1e1e2e] bg-[#0a0a0f] text-[#6b7280] hover:text-[#e8e8f0]'
                  }`}
                >
                  {u}u
                  <span className="block text-[10px] opacity-60">{formatCurrency(u * unit)}</span>
                </button>
              ))}
            </div>
            {errors.units && <p className="text-xs text-[#e74c3c]">{errors.units}</p>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            id="date"
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <Select
            id="result"
            label="Result"
            value={result}
            onChange={(e) => setResult(e.target.value as Bet['result'])}
            options={RESULTS.map((r) => ({ value: r, label: r }))}
          />
        </div>

        <Textarea
          id="notes"
          label="Notes / Reasoning (optional)"
          placeholder="Why you like this bet..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </Card>

      <div className="flex gap-3">
        <Link href="/" className="flex-1">
          <Button type="button" variant="secondary" className="w-full">
            Cancel
          </Button>
        </Link>
        <Button type="submit" variant="primary" className="flex-1">
          {existing ? 'Save Changes' : 'Add Bet'}
        </Button>
      </div>
    </form>
  )
}
