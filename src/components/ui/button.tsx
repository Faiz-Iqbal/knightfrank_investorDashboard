import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

// Every control answers the same way: hover one step lighter (or an underline), pressed one step
// darker, colour only. hover: applies only on devices that can hover, so touch never sees it.
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 h-12 px-7 text-[15px] font-semibold border transition-colors disabled:opacity-50 disabled:pointer-events-none',
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-primary-foreground border-primary hover:bg-primary-hover hover:border-primary-hover active:bg-ink active:border-ink',
        secondary: 'bg-white text-primary border-primary hover:bg-surface active:bg-border',
        // No underline at rest; it fades in on hover.
        text: 'border-transparent bg-transparent text-primary px-0 h-auto underline decoration-transparent underline-offset-4 hover:decoration-current active:text-muted',
        // Underlined at rest; the underline thickens on hover.
        link: 'border-transparent bg-transparent text-primary px-0 h-auto underline underline-offset-4 hover:decoration-2 active:text-muted',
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
