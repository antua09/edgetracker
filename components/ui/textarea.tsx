import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-xs text-[#6b7280] uppercase tracking-widest">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          rows={3}
          className={cn(
            'w-full rounded-lg border border-[#1e1e2e] bg-[#0a0a0f] px-3 py-2.5 text-sm text-[#e8e8f0] font-mono',
            'placeholder:text-[#3a3a4e] resize-none',
            'focus:outline-none focus:border-[#2ecc71]/50 focus:ring-1 focus:ring-[#2ecc71]/20',
            'transition-colors',
            error && 'border-[#e74c3c]/50',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-[#e74c3c]">{error}</p>}
      </div>
    )
  }
)
Textarea.displayName = 'Textarea'
