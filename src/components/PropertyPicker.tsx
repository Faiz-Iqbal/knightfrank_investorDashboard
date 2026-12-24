import { ChevronDown } from 'lucide-react'
import type { Property } from '@/types/property'

interface Props {
  /** The property shown in this column. */
  property: Property
  /** Every compared property, in list order. */
  options: Property[]
  /** Says which column it changes, such as "First property shown". */
  label: string
  /** The id of the visible name, which also names the column. */
  nameId: string
  onPick: (id: string) => void
}

// A native select, so the phone opens its own picker. A select cannot wrap its text, so the name is
// drawn as ordinary text and the real, see-through select lies over the whole box. The box shows the
// focus outline for it. The text is hidden from screen readers, which hear the select instead.
export function PropertyPicker({ property, options, label, nameId, onPick }: Props) {
  return (
    <div className="relative flex h-full min-h-11 items-center gap-1 border border-border-strong bg-white py-1 pr-1.5 pl-2 transition-colors hover:border-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary">
      <span id={nameId} aria-hidden="true" className="min-w-0 flex-1 wrap-break-word text-sm leading-tight font-semibold">
        {property.name}
      </span>
      <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
      {/* 16px text: iPhones zoom the page in when a smaller field gets focus. It reaches over the
          box's border, so the target is the full 44px. */}
      <select
        aria-label={label}
        value={property.id}
        onChange={(e) => onPick(e.target.value)}
        className="absolute -inset-px size-[calc(100%+2px)] cursor-pointer appearance-none text-base opacity-0"
      >
        {options.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </div>
  )
}
