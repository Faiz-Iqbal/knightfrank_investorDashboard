import { X } from 'lucide-react'
import { isNumericChip, type PageChip, type PageChipKey } from '@/lib/filterChips'

interface Props {
  chips: PageChip[]
  onRemove: (key: PageChipKey) => void
}

// Renders nothing when no filter is applied, so the page has no empty gap.
export function ChipRow({ chips, onRemove }: Props) {
  if (chips.length === 0) return null
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-wrap gap-2" aria-label="Applied filters">
        {chips.map((chip) => (
          <li
            key={chip.key}
            className="flex items-center gap-2 border border-border-strong bg-white py-1 pr-1 pl-3 text-[14px]"
          >
            {chip.label}
            <button
              type="button"
              aria-label={`Remove ${chip.label}`}
              className="flex size-7 items-center justify-center text-ink transition-colors hover:bg-surface active:bg-border"
              onClick={() => onRemove(chip.key)}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {chips.some(isNumericChip) && (
        <p className="text-[13px] text-muted">
          Properties without a stated figure are hidden while a filter on that figure is applied.
        </p>
      )}
    </div>
  )
}
