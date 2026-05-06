import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'green' | 'amber'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-[#2ecc71] text-black hover:bg-[#27ae60] font-semibold',
  secondary: 'bg-[#1e1e2e] text-[#e8e8f0] hover:bg-[#2a2a3e] border border-[#2a2a3e]',
  ghost: 'text-[#6b7280] hover:text-[#e8e8f0] hover:bg-[#1e1e2e]',
  danger: 'bg-[#e74c3c]/10 text-[#e74c3c] hover:bg-[#e74c3c]/20 border border-[#e74c3c]/30',
  green: 'bg-[#2ecc71]/10 text-[#2ecc71] hover:bg-[#2ecc71]/20 border border-[#2ecc71]/30',
  amber: 'bg-[#f39c12]/10 text-[#f39c12] hover:bg-[#f39c12]/20 border border-[#f39c12]/30',
}

const sizes: Record<Size, string> = {
  sm: 'px-2.5 py-1 text-xs rounded-md',
  md: 'px-4 py-2 text-sm rounded-lg',
  lg: 'px-6 py-3 text-base rounded-lg',
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'secondary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center gap-1.5 font-mono transition-colors disabled:opacity-40 disabled:cursor-not-allowed',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'
