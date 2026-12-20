import type { InputHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'h-12 w-full border border-input bg-white px-3 text-[15px] text-ink placeholder:text-muted transition-colors disabled:opacity-60',
        // Hover never softens the ink border of a field with an error.
        'enabled:not-aria-[invalid=true]:hover:border-muted',
        'aria-[invalid=true]:border-ink',
        className,
      )}
      {...props}
    />
  )
}
