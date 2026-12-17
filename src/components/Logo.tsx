import { cn } from '@/lib/utils'

interface Props {
  /** white on dark green, red on white, black where red does not suit. */
  variant?: 'red' | 'white' | 'black'
  className?: string
}

const colours = { red: 'text-kf-red', white: 'text-white', black: 'text-black' }

// TODO: replace with official logo. Swap the real files from public/brand/ in here only.
export function Logo({ variant = 'red', className }: Props) {
  return (
    <span className={cn('text-2xl font-semibold tracking-tight leading-none', colours[variant], className)}>
      Knight Frank
    </span>
  )
}
