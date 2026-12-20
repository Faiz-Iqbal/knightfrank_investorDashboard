import { X } from 'lucide-react'
import type { UnderstoodChip, UnderstoodKey } from '@/lib/understoodChips'
import { cn } from '@/lib/utils'

interface Props {
  chips: UnderstoodChip[]
  /** Only the latest reply that changed the filters can be corrected; older ones are a record. */
  removable: boolean
  onRemove: (key: UnderstoodKey) => void
}

export function UnderstoodChipList({ chips, removable, onRemove }: Props) {
  return (
    // Wider gaps below 1024px, so the 44px tap areas of neighbouring remove buttons never overlap.
    <ul aria-label="Understood" className="flex flex-wrap gap-1.5 max-lg:gap-x-3 max-lg:gap-y-4">
      {chips.map((chip) => {
        // The region lives in the path, so it is changed with the Region dropdown, not here.
        const canRemove = removable && chip.key !== 'region'
        return (
          <li
            key={chip.key}
            className={cn(
              'flex h-7 items-center gap-1 border border-border-strong bg-white pl-2.5 text-[12px]',
              canRemove ? 'pr-0.5 text-ink' : 'pr-2.5 text-muted',
            )}
          >
            {chip.label}
            {canRemove && (
              <button
                type="button"
                aria-label={`Remove ${chip.label}`}
                // An invisible 44px tap area below 1024px; the visible chip stays small.
                className="relative flex size-6 items-center justify-center transition-colors hover:bg-surface active:bg-border max-lg:before:absolute max-lg:before:-inset-2.5"
                onClick={() => onRemove(chip.key)}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
