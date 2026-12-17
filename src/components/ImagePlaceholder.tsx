import { cn } from '@/lib/utils'

// Stands in for photography until images are supplied. Decorative, so hidden from screen readers.
export function ImagePlaceholder({ label, className }: { label: string; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('flex items-center justify-center bg-kf-green text-xs text-white/70', className)}
    >
      {label}
    </div>
  )
}
