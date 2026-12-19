import { NOT_STATED } from '@/lib/compareTable'
import { keyMetrics, leaseMetrics, type MetricCell } from '@/lib/propertyDetail'
import { cn } from '@/lib/utils'
import type { Property } from '@/types/property'

// Both breakpoints use the min-[...px] form: mixing sm: with min-[1360px]: let Tailwind emit the
// 3-column rule after the 5-column one, so 3 columns won at every width.
const GRID = 'grid grid-cols-2 gap-x-6 gap-y-5 min-[640px]:grid-cols-3 min-[1360px]:grid-cols-5'

function Metric({ cell }: { cell: MetricCell }) {
  // Yield is the figure investors screen on first, so it gets the large serif figure, as on the cards.
  const large = cell.key === 'yield' && cell.value !== NOT_STATED
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-[13px] text-muted">{cell.label}</dt>
      <dd className={cn('text-ink', large ? 'font-serif text-4xl leading-none' : 'text-lg font-semibold leading-snug')}>
        {cell.value}
        {cell.notes.map((note) => (
          <span key={note} className="block pt-0.5 font-sans text-xs font-normal text-muted">
            {note}
          </span>
        ))}
      </dd>
    </div>
  )
}

export function KeyMetrics({ property }: { property: Property }) {
  const lease = leaseMetrics(property)
  return (
    <section aria-label="Key figures" className="flex flex-col border-y border-border">
      <dl className={cn(GRID, 'py-6')}>
        {keyMetrics(property).map((cell) => (
          <Metric key={cell.key} cell={cell} />
        ))}
      </dl>
      {lease.length > 0 && (
        <dl className={cn(GRID, 'border-t border-border py-5')}>
          {lease.map((cell) => (
            <Metric key={cell.key} cell={cell} />
          ))}
        </dl>
      )}
    </section>
  )
}
