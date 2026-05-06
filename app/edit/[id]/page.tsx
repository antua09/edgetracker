'use client'

import { useStore } from '@/lib/store'
import BetForm from '@/components/BetForm'
import Link from 'next/link'

export default function EditBetPage({ params }: { params: { id: string } }) {
  const bet = useStore((s) => s.bets.find((b) => b.id === params.id))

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
