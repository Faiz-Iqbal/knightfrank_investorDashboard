import type { VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/lib/utils'

// ComponentProps includes ref: in React 19 a ref is an ordinary prop, so it reaches the <button>.
type Props = ComponentProps<'button'> & VariantProps<typeof buttonVariants>

export function Button({ className, variant, ...props }: Props) {
  return <button className={cn(buttonVariants({ variant }), className)} {...props} />
}
