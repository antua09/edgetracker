'use client'

import { useEffect, useState } from 'react'
import { useStore, unitSize, currentBankroll } from '@/lib/store'
import { formatCurrency } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Check, AlertTriangle } from 'lucide-react'
import { useAuth } from '@/lib/authContext'

export default function SettingsPage() {
  const { config, setConfig, bets } = useStore()
  const { user } = useAuth()

  const [bankroll, setBankroll] = useState(String(config.initialBankroll))
  const [unitPct, setUnitPct] = useState(String(config.unitPct))
  const [saved, setSaved] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [manualBankroll, setManualBankroll] = useState(
    config.currentBankrollOverride !== undefined ? String(config.currentBankrollOverride) : ''
  )
  const [manualSaved, setManualSaved] = useState(false)
  const [showReset, setShowReset] = useState(false)

  useEffect(() => {
    setBankroll(String(config.initialBankroll))
    setUnitPct(String(config.unitPct))
    setManualBankroll(
      config.currentBankrollOverride !== undefined ? String(config.currentBankrollOverride) : ''
    )
  }, [config])

  const parsedBankroll = parseFloat(bankroll)
  const parsedUnitPct = parseFloat(unitPct)
  const previewUnit =
    !isNaN(parsedBankroll) && !isNaN(parsedUnitPct)
      ? (parsedBankroll * parsedUnitPct) / 100
      : null

  const currentUnit = unitSize(config)
  const bankrollNow = currentBankroll(bets, config)

  function validate() {
    const e: Record<string, string> = {}
    if (isNaN(parsedBankroll) || parsedBankroll <= 0) e.bankroll = 'Must be a positive number'
    if (isNaN(parsedUnitPct) || parsedUnitPct <= 0 || parsedUnitPct > 100)
      e.unitPct = 'Must be between 0.1 and 100'
    return e
  }

  async function handleSave() {
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    await setConfig({ initialBankroll: parsedBankroll, unitPct: parsedUnitPct })
    setSaved(true)
    setErrors({})
    setTimeout(() => setSaved(false), 2500)
  }

  async function handleSaveManual() {
    const val = parseFloat(manualBankroll)
    if (isNaN(val) || val <= 0) return
    await setConfig({ currentBankrollOverride: val })
    setManualSaved(true)
    setTimeout(() => setManualSaved(false), 2500)
  }

  async function handleClearManual() {
    await setConfig({ currentBankrollOverride: undefined })
    setManualBankroll('')
  }

  return (
    <div className="page-enter space-y-6 max-w-lg">
      <div>
        <h1 className="font-heading text-3xl tracking-widest text-[#e8e8f0]">SETTINGS</h1>
        <p className="text-xs text-[#6b7280] font-mono mt-0.5">{user?.email}</p>
      </div>

      {/* Current stats */}
      <Card>
        <p className="text-[10px] uppercase tracking-widest text-[#6b7280] mb-3">Current State</p>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-[#6b7280] mb-1">Initial</p>
            <p className="text-lg font-heading text-[#e8e8f0]">{formatCurrency(config.initialBankroll)}</p>
          </div>
          <div>
            <p className="text-xs text-[#6b7280] mb-1">
              Current
              {config.currentBankrollOverride !== undefined && (
                <span className="ml-1 text-[#f39c12]">manual</span>
              )}
            </p>
            <p className={`text-lg font-heading ${bankrollNow >= config.initialBankroll ? 'text-[#2ecc71]' : 'text-[#e74c3c]'}`}>
              {formatCurrency(bankrollNow)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#6b7280] mb-1">1 Unit</p>
            <p className="text-lg font-heading text-[#e8e8f0]">{formatCurrency(currentUnit)}</p>
          </div>
        </div>
      </Card>

      {/* Bankroll config */}
      <Card className="space-y-4">
        <Input
          id="bankroll"
          label="Initial Bankroll ($)"
          type="number"
          min="1"
          step="any"
          placeholder="1000"
          value={bankroll}
          onChange={(e) => { setBankroll(e.target.value); setErrors((p) => ({ ...p, bankroll: '' })) }}
          error={errors.bankroll}
          hint="Starting bankroll used to calculate P&L"
        />
        <Input
          id="unitPct"
          label="Unit Size (% of bankroll)"
          type="number"
          min="0.1"
          max="100"
          step="0.1"
          placeholder="2"
          value={unitPct}
          onChange={(e) => { setUnitPct(e.target.value); setErrors((p) => ({ ...p, unitPct: '' })) }}
          error={errors.unitPct}
          hint="1 unit = X% of initial bankroll. 2% is common."
        />
        {previewUnit !== null && (
          <div className="rounded-lg border border-[#1e1e2e] bg-[#0a0a0f] p-3">
            <p className="text-[10px] uppercase tracking-widest text-[#6b7280] mb-2">Unit Sizes Preview</p>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[1, 2, 3].map((u) => (
                <div key={u}>
                  <p className="text-xs text-[#6b7280]">{u}u</p>
                  <p className="text-sm text-[#2ecc71] font-mono">{formatCurrency(u * previewUnit)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        <Button variant="primary" className="w-full" onClick={handleSave}>
          {saved ? <><Check className="w-4 h-4" /> Saved</> : 'Save Settings'}
        </Button>
      </Card>

      {/* Manual bankroll override */}
      <Card className="space-y-3">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[#6b7280] mb-0.5">Manual Bankroll</p>
          <p className="text-xs text-[#3a3a4e] font-mono">
            Override the calculated bankroll with your actual account balance.
          </p>
        </div>
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <Input
              id="manualBankroll"
              label=""
              type="number"
              min="1"
              step="any"
              placeholder="e.g. 1250.00"
              value={manualBankroll}
              onChange={(e) => setManualBankroll(e.target.value)}
            />
          </div>
          <Button variant="primary" size="sm" onClick={handleSaveManual} disabled={!manualBankroll} className="mb-0.5">
            {manualSaved ? <Check className="w-4 h-4" /> : 'Set'}
          </Button>
          {config.currentBankrollOverride !== undefined && (
            <Button variant="secondary" size="sm" onClick={handleClearManual} className="mb-0.5">
              Clear
            </Button>
          )}
        </div>
        {config.currentBankrollOverride !== undefined && (
          <p className="text-xs text-[#f39c12] font-mono">
            Override active: {formatCurrency(config.currentBankrollOverride)}
          </p>
        )}
      </Card>

      {/* Danger zone */}
      <Card className="border-[#e74c3c]/20">
        <p className="text-[10px] uppercase tracking-widest text-[#e74c3c]/70 mb-3">Danger Zone</p>
        {!showReset ? (
          <Button variant="danger" size="sm" onClick={() => setShowReset(true)}>
            <AlertTriangle className="w-3 h-3" /> Clear All Bets
          </Button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-[#e8e8f0] font-mono">
              This will delete ALL your bets. This cannot be undone.
            </p>
            <div className="flex gap-2">
              <Button
                variant="danger"
                size="sm"
                className="flex-1"
                onClick={async () => {
                  const { bets, deleteBet } = useStore.getState()
                  await Promise.all(bets.map((b) => deleteBet(b.id)))
                  setShowReset(false)
                }}
              >
                Yes, Delete All Bets
              </Button>
              <Button variant="secondary" size="sm" className="flex-1" onClick={() => setShowReset(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
