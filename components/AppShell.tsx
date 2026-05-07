'use client'

import { useState } from 'react'
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { useAuth } from '@/lib/authContext'
import Navbar from './Navbar'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import Logo from './Logo'

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
      <div className="flex items-center gap-3 animate-pulse">
        <Logo size={28} />
        <span className="font-mono text-sm tracking-widest uppercase text-[#3a3a4e]">Loading...</span>
      </div>
    </div>
  )
}

function AuthScreen() {
  const [view, setView] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch {
      setError('Email or password incorrect.')
    } finally {
      setLoading(false)
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password !== confirm) { setError('Passwords do not match.'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return }
    setLoading(true)
    try {
      await createUserWithEmailAndPassword(auth, email, password)
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') setError('Email already registered.')
      else setError('Could not create account. Try again.')
    } finally {
      setLoading(false)
    }
  }

  function switchView(v: 'login' | 'register') {
    setView(v)
    setError('')
    setEmail('')
    setPassword('')
    setConfirm('')
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center space-y-1">
          <div className="flex items-center justify-center gap-2.5">
            <Logo size={34} />
            <span className="font-heading text-2xl tracking-widest text-[#e8e8f0]">EDGETRACKER</span>
          </div>
          <p className="text-xs text-[#6b7280] font-mono">
            {view === 'login' ? 'Sign in to your account' : 'Create your account'}
          </p>
        </div>

        <form
          onSubmit={view === 'login' ? handleLogin : handleRegister}
          className="space-y-4 bg-[#111118] border border-[#1e1e2e] rounded-xl p-6"
        >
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
            autoComplete={view === 'login' ? 'current-password' : 'new-password'}
            placeholder="Min. 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {view === 'register' && (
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
          )}
          {error && <p className="text-xs text-[#e74c3c] font-mono">{error}</p>}
          <Button variant="primary" className="w-full" disabled={loading}>
            {loading
              ? (view === 'login' ? 'Signing in...' : 'Creating account...')
              : (view === 'login' ? 'Sign In' : 'Create Account')}
          </Button>
        </form>

        <p className="text-center text-xs font-mono text-[#6b7280]">
          {view === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => switchView(view === 'login' ? 'register' : 'login')}
            className="text-[#2ecc71] hover:underline"
          >
            {view === 'login' ? 'Create one →' : 'Sign in →'}
          </button>
        </p>
      </div>
    </div>
  )
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) return <LoadingScreen />
  if (!user) return <AuthScreen />

  return (
    <>
      <Navbar />
      <main className="md:ml-56 min-h-screen pb-24 md:pb-8">
        <div className="max-w-4xl mx-auto px-4 py-6">{children}</div>
      </main>
    </>
  )
}
