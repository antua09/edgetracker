import { cn } from '@/lib/utils'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-[#1e1e2e] bg-[#111118] p-4',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
