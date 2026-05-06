import { cn } from '@/lib/utils'

type Variant = 'green' | 'red' | 'amber' | 'neutral' | 'blue'

const variants: Record<Variant, string> = {
  green: 'bg-[#2ecc71]/10 text-[#2ecc71] border-[#2ecc71]/30',
  red: 'bg-[#e74c3c]/10 text-[#e74c3c] border-[#e74c3c]/30',
  amber: 'bg-[#f39c12]/10 text-[#f39c12] border-[#f39c12]/30',
  neutral: 'bg-[#1e1e2e] text-[#6b7280] border-[#2a2a3e]',
  blue: 'bg-[#3b82f6]/10 text-[#3b82f6] border-[#3b82f6]/30',
}

interface BadgeProps {
  variant?: Variant
  children: React.ReactNode
  className?: string
}

export function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-mono font-medium',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}

export function resultVariant(result: string): Variant {
  if (result === 'Won') return 'green'
  if (result === 'Lost') return 'red'
  if (result === 'Push') return 'amber'
  return 'neutral'
}
