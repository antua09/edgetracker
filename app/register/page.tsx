'use client'

import { useState } from 'react'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { BarChart2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password !== confirm) { setError('Passwords do not match.'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return }
    setLoading(true)
    try {
      await createUserWithEmailAndPassword(auth, email, password)
      router.replace('/')
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') setError('Email already registered.')
      else setError('Could not create account. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center space-y-1">
          <div className="flex items-center justify-center gap-2">
            <BarChart2 className="text-[#2ecc71] w-6 h-6" />
            <span className="font-heading text-2xl tracking-widest text-[#e8e8f0]">EDGETRACKER</span>
          </div>
          <p className="text-xs text-[#6b7280] font-mono">Create your account</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4 bg-[#111118] border border-[#1e1e2e] rounded-xl p-6">
          <Input
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="Min. 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Input
            id="confirm"
            label="Confirm Password"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
          {error && <p className="text-xs text-[#e74c3c] font-mono">{error}</p>}
          <Button variant="primary" className="w-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <p className="text-center text-xs font-mono text-[#6b7280]">
          Already have an account?{' '}
          <Link href="/login" className="text-[#2ecc71] hover:underline">
            Sign in →
          </Link>
        </p>
      </div>
    </div>
  )
}
