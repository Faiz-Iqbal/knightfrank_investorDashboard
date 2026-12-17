import type { InputHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'h-12 w-full border border-input bg-white px-3 text-[15px] text-ink placeholder:text-muted disabled:opacity-60',
        'aria-[invalid=true]:border-ink',
        className,
      )}
      {...props}
    />
  )
}
