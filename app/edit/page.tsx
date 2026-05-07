'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { useStore } from '@/lib/store'
import BetForm from '@/components/BetForm'
import Link from 'next/link'

function EditBetContent() {
  const searchParams = useSearchParams()
  const id = searchParams.get('id') ?? ''
  const bet = useStore((s) => s.bets.find((b) => b.id === id))

  if (!bet) {
    return (
      <div className="text-center py-20">
        <p className="text-[#6b7280] font-mono">Bet not found.</p>
        <Link href="/" className="text-[#2ecc71] text-sm hover:underline mt-2 block">
          ← Back to Dashboard
        </Link>
      </div>
    )
  }

  return <BetForm existing={bet} />
}

export default function EditBetPage() {
  return (
    <Suspense fallback={null}>
      <EditBetContent />
    </Suspense>
  )
}
