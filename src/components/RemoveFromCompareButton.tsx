import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  name: string
  onRemove: () => void
  className?: string
}

// An X in a 44px target. The property name is in the label, so several on one page can be told apart.
export function RemoveFromCompareButton({ name, onRemove, className }: Props) {
  const label = `Remove ${name} From Compare`
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onRemove}
      className={cn(
        'flex size-11 shrink-0 items-center justify-center text-primary transition-colors hover:bg-surface active:bg-border',
        className,
      )}
    >
      <X className="size-4" aria-hidden="true" />
    </button>
  )
}
