import { cn } from '@/lib/utils'

interface StatsCardProps {
  label: string
  value: string
  sub?: string
  trend?: 'up' | 'down' | 'neutral'
  className?: string
}

export default function StatsCard({ label, value, sub, trend, className }: StatsCardProps) {
  return (
    <div className={cn('rounded-xl border border-[#1e1e2e] bg-[#111118] p-4', className)}>
      <p className="text-[10px] uppercase tracking-widest text-[#6b7280] mb-2">{label}</p>
      <p
        className={cn(
          'text-2xl font-heading tracking-wider',
          trend === 'up' && 'text-[#2ecc71]',
          trend === 'down' && 'text-[#e74c3c]',
          (!trend || trend === 'neutral') && 'text-[#e8e8f0]'
        )}
      >
        {value}
      </p>
      {sub && <p className="text-xs text-[#6b7280] mt-1 font-mono">{sub}</p>}
    </div>
  )
}
