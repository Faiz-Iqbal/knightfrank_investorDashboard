import type { ReactNode } from 'react'
import type { SortKey } from '@/lib/filters'
import { Label } from '@/components/ui/label'
import { regionLabel } from '@/lib/regionLabel'

const SORT_LABELS: { key: SortKey; label: string }[] = [
  { key: 'yield-desc', label: 'Highest Yield' },
  { key: 'price-asc', label: 'Price Low to High' },
  { key: 'price-desc', label: 'Price High to Low' },
  { key: 'income-desc', label: 'Net Income' },
  { key: 'size-desc', label: 'Size' },
]

interface Props {
  count: number
  regionName: string
  country?: string
  assetClassLabel?: string
  sort: SortKey
  /** A limit is applied ("the top 3"), so the count is a ranking, not everything that matches. */
  limited?: boolean
  onSortChange: (sort: SortKey) => void
  /** The mobile Filters button, passed in so this component stays about the results line. */
  filterControl?: ReactNode
}

export function ResultsToolbar({
  count,
  regionName,
  country,
  assetClassLabel,
  sort,
  limited = false,
  onSortChange,
  filterControl,
}: Props) {
  const place = [regionLabel(regionName), country, assetClassLabel].filter(Boolean).join(', ')
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p aria-live="polite">
        <b>
          {limited ? 'Top ' : ''}
          {count} {count === 1 ? 'Opportunity' : 'Opportunities'}
        </b>{' '}
        in {place}
      </p>
      {/* min-w-0 on the group and the select: on a 360px phone the select gives up a little width,
          so the Filters button never has to wrap. 44px tall below 1024px for touch. */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        {filterControl}
        <Label htmlFor="sort-select">Sort</Label>
        <select
          id="sort-select"
          className="h-10 min-w-0 border border-border-strong bg-white px-3 text-[15px] text-ink transition-colors hover:border-muted max-lg:h-11"
          value={sort}
          onChange={(e) => onSortChange(e.target.value as SortKey)}
        >
          {SORT_LABELS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
