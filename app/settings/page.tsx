'use client'

import { useEffect, useState } from 'react'
import { useStore, unitSize, currentBankroll } from '@/lib/store'
import { formatCurrency } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Check, AlertTriangle, Plus, Pencil, Trash2, User } from 'lucide-react'

export default function SettingsPage() {
  const {
    config, setConfig, bets,
    profiles, activeProfileId,
    createProfile, switchProfile, deleteProfile, renameProfile,
  } = useStore()

  // Bankroll config
  const [bankroll, setBankroll] = useState(String(config.initialBankroll))
  const [unitPct, setUnitPct] = useState(String(config.unitPct))
  const [saved, setSaved] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Manual bankroll override
  const [manualBankroll, setManualBankroll] = useState(
    config.currentBankrollOverride !== undefined ? String(config.currentBankrollOverride) : ''
  )
  const [manualSaved, setManualSaved] = useState(false)

  // Profile management
  const [newProfileName, setNewProfileName] = useState('')
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [showReset, setShowReset] = useState(false)

  // Sync local form state when profile switches
  useEffect(() => {
    setBankroll(String(config.initialBankroll))
    setUnitPct(String(config.unitPct))
    setManualBankroll(
      config.currentBankrollOverride !== undefined ? String(config.currentBankrollOverride) : ''
    )
    setErrors({})
    setSaved(false)
  }, [activeProfileId])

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

  function handleSave() {
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setConfig({ initialBankroll: parsedBankroll, unitPct: parsedUnitPct })
    setSaved(true)
    setErrors({})
    setTimeout(() => setSaved(false), 2500)
  }

  function handleSaveManual() {
    const val = parseFloat(manualBankroll)
    if (isNaN(val) || val <= 0) return
    setConfig({ currentBankrollOverride: val })
    setManualSaved(true)
    setTimeout(() => setManualSaved(false), 2500)
  }

  function handleClearManual() {
    setConfig({ currentBankrollOverride: undefined })
    setManualBankroll('')
  }

  function handleCreateProfile() {
    const name = newProfileName.trim()
    if (!name) return
    createProfile(name)
    setNewProfileName('')
  }

  function handleStartRename(id: string, currentName: string) {
    setRenamingId(id)
    setRenameValue(currentName)
  }

  function handleConfirmRename(id: string) {
    const name = renameValue.trim()
    if (name) renameProfile(id, name)
    setRenamingId(null)
  }

  return (
    <div className="page-enter space-y-6 max-w-lg">
      <div>
        <h1 className="font-heading text-3xl tracking-widest text-[#e8e8f0]">SETTINGS</h1>
        <p className="text-xs text-[#6b7280] font-mono mt-0.5">Bankroll & profile configuration</p>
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
              Current{config.currentBankrollOverride !== undefined && (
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

        <div className="flex gap-2">
          <Input
            id="manualBankroll"
            label=""
            type="number"
            min="1"
            step="any"
            placeholder="e.g. 1250.00"
            value={manualBankroll}
            onChange={(e) => setManualBankroll(e.target.value)}
            className="flex-1"
          />
          <div className="flex gap-2 pt-0 items-end pb-0.5">
            <Button variant="primary" size="sm" onClick={handleSaveManual} disabled={!manualBankroll}>
              {manualSaved ? <Check className="w-4 h-4" /> : 'Set'}
            </Button>
            {config.currentBankrollOverride !== undefined && (
              <Button variant="secondary" size="sm" onClick={handleClearManual}>
                Clear
              </Button>
            )}
          </div>
        </div>

        {config.currentBankrollOverride !== undefined && (
          <p className="text-xs text-[#f39c12] font-mono">
            Override active: {formatCurrency(config.currentBankrollOverride)}
          </p>
        )}
      </Card>

      {/* Profile management */}
      <Card className="space-y-4">
        <p className="text-[10px] uppercase tracking-widest text-[#6b7280]">Profiles</p>

        <div className="space-y-2">
          {profiles.map((p) => (
            <div
              key={p.id}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border transition-colors ${
                p.id === activeProfileId
                  ? 'border-[#2ecc71]/30 bg-[#2ecc71]/5'
                  : 'border-[#1e1e2e] bg-[#0a0a0f]'
              }`}
            >
              <User className={`w-4 h-4 shrink-0 ${p.id === activeProfileId ? 'text-[#2ecc71]' : 'text-[#3a3a4e]'}`} />

              {renamingId === p.id ? (
                <input
                  autoFocus
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleConfirmRename(p.id); if (e.key === 'Escape') setRenamingId(null) }}
                  className="flex-1 bg-transparent text-sm font-mono text-[#e8e8f0] border-b border-[#2ecc71] outline-none"
                />
              ) : (
                <span className="flex-1 text-sm font-mono text-[#e8e8f0] truncate">{p.name}</span>
              )}

              {p.id === activeProfileId && renamingId !== p.id && (
                <span className="text-[10px] font-mono text-[#2ecc71] uppercase tracking-widest">active</span>
              )}

              <div className="flex gap-1 shrink-0">
                {renamingId === p.id ? (
                  <Button size="sm" variant="primary" onClick={() => handleConfirmRename(p.id)}>
                    <Check className="w-3 h-3" />
                  </Button>
                ) : (
                  <>
                    {p.id !== activeProfileId && (
                      <Button size="sm" variant="secondary" onClick={() => switchProfile(p.id)}>
                        Switch
                      </Button>
                    )}
                    <Button size="sm" variant="secondary" onClick={() => handleStartRename(p.id, p.name)}>
                      <Pencil className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => deleteProfile(p.id)}
                      disabled={profiles.length === 1}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="New profile name..."
            value={newProfileName}
            onChange={(e) => setNewProfileName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleCreateProfile() }}
            className="flex-1 bg-[#0a0a0f] border border-[#1e1e2e] rounded-lg px-3 py-2 text-sm font-mono text-[#e8e8f0] placeholder:text-[#3a3a4e] outline-none focus:border-[#2ecc71]/40 transition-colors"
          />
          <Button variant="primary" size="sm" onClick={handleCreateProfile} disabled={!newProfileName.trim()}>
            <Plus className="w-4 h-4" /> Add
          </Button>
        </div>
      </Card>

      {/* Danger zone */}
      <Card className="border-[#e74c3c]/20">
        <p className="text-[10px] uppercase tracking-widest text-[#e74c3c]/70 mb-3">Danger Zone</p>

        {!showReset ? (
          <Button variant="danger" size="sm" onClick={() => setShowReset(true)}>
            <AlertTriangle className="w-3 h-3" /> Clear All Data
          </Button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-[#e8e8f0] font-mono">
              This will delete ALL profiles and bets. Cannot be undone.
            </p>
            <div className="flex gap-2">
              <Button
                variant="danger"
                size="sm"
                className="flex-1"
                onClick={() => { localStorage.removeItem('edgetracker-store'); window.location.reload() }}
              >
                Yes, Wipe Everything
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
