import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 h-12 px-7 text-[15px] font-semibold border transition-colors disabled:opacity-50 disabled:pointer-events-none',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground border-primary hover:bg-primary-hover hover:border-primary-hover',
        secondary: 'bg-white text-primary border-primary hover:bg-surface',
        text: 'border-transparent bg-transparent text-primary px-0 h-auto',
      },
    },
    defaultVariants: { variant: 'primary' },
  },
)

// ComponentProps includes ref: in React 19 a ref is an ordinary prop, so it reaches the <button>.
type Props = ComponentProps<'button'> & VariantProps<typeof buttonVariants>

export function Button({ className, variant, ...props }: Props) {
  return <button className={cn(buttonVariants({ variant }), className)} {...props} />
}
