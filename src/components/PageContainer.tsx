import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

// Keeps content in one centred column on wide screens and owns the page's side padding.
// Backgrounds and borders belong to the parent, so they still run edge to edge.
export function PageContainer({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mx-auto w-full max-w-[1760px] px-6 md:px-20', className)} {...props} />
}
