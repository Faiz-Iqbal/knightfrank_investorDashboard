import { NOT_STATED } from '@/lib/compareTable'
import type { ComparisonRow } from '@/lib/comparison'
import { cn } from '@/lib/utils'

const noteClass = 'text-xs text-muted paper:text-[10px] paper:leading-snug'
const valueClass = 'text-[15px] font-semibold paper:text-xs'

interface Props {
  row: ComparisonRow
  /** Which column: the same position as the property in the list. */
  index: number
}

// What goes inside one cell. The rules (text, tag, bar length) are already worked out in lib/comparison.ts.
export function ComparisonCell({ row, index }: Props) {
  if (row.kind === 'highlights') {
    return (
      <ul className="flex list-disc flex-col gap-1 pl-4 text-sm paper:gap-0 paper:pl-3 paper:text-[11px] paper:leading-snug lg:text-[15px]">
        {row.cells[index].map((highlight) => (
          <li key={highlight} className="wrap-break-word">
            {highlight}
          </li>
        ))}
      </ul>
    )
  }

  if (row.kind === 'advisor') {
    const advisor = row.cells[index]
    return (
      <div className="flex flex-col gap-0.5 paper:gap-0">
        <p className={cn(valueClass, 'text-kf-red')}>{advisor.name}</p>
        <p className="text-[13px] text-muted paper:text-[11px]">{advisor.phone}</p>
        <p className={noteClass}>Fictional advisor</p>
      </div>
    )
  }

  const { value, notes, tag, bar } = row.cells[index]
  // Yield is the figure investors screen on first, so it is large, as on the cards.
  const large = row.key === 'yield' && value !== NOT_STATED
  return (
    <div className="flex flex-col gap-0.5 paper:gap-0">
      {/* Tighter on a phone, so the longest price and its tag fit on one line at 390px. */}
      <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 paper:gap-x-2.5 md:gap-x-2.5">
        <span className={cn('min-w-0', large ? 'font-serif text-4xl leading-none paper:text-2xl paper:leading-none' : valueClass)}>
          {value}
        </span>
        {tag && (
          <span className="border border-primary px-1 py-0.5 text-xs text-ink md:px-1.5 paper:px-1 paper:py-0 paper:text-[10px]">
            {tag}
          </span>
        )}
      </p>
      {notes.map((note) => (
        <p key={note} className={noteClass}>
          {note}
        </p>
      ))}
      {/* Decoration: the figure and the tag already say it in words. */}
      {bar && (
        <div aria-hidden="true" className="mt-2 h-1 bg-surface paper:mt-1">
          <div className={cn('h-full', bar.lead ? 'bg-primary' : 'bg-border-strong')} style={{ width: `${bar.share * 100}%` }} />
        </div>
      )}
    </div>
  )
}
