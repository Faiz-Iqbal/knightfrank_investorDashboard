import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { PropertyGrid } from '@/components/PropertyGrid'
import { textLinkClass } from '@/components/ui/text-link'
import type { Property } from '@/types/property'

const PAGE_SIZE = 12

interface Props {
  properties: Property[]
  clearHref: string
  /** The region and query string these results belong to. When it changes, Show More starts again at 12. */
  resultsKey: string
}

export function PropertyResults({ properties, clearHref, resultsKey }: Props) {
  // The Show More count is stored with the results it belongs to. Under a different region or query
  // it no longer applies, so the count is back to one page. This is worked out while rendering,
  // so the component (and the cards in it) stays mounted: a card still in the results is not redrawn
  // from scratch and does not play its entrance again.
  const [more, setMore] = useState({ key: resultsKey, visible: PAGE_SIZE })
  const visible = more.key === resultsKey ? more.visible : PAGE_SIZE

  if (properties.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 border border-border bg-surface p-8">
        <p className="text-lg font-bold">No opportunities match these filters</p>
        <Link to={clearHref} className={textLinkClass}>
          Clear Filters
        </Link>
      </div>
    )
  }

  const shown = Math.min(visible, properties.length)
  return (
    <div className="flex flex-col gap-8">
      <PropertyGrid properties={properties.slice(0, shown)} batchSize={PAGE_SIZE} />
      <div className="flex flex-col items-center gap-4 pb-4">
        <p className="text-sm text-muted">
          Showing {shown} of {properties.length}
        </p>
        {shown < properties.length && (
          <Button variant="secondary" onClick={() => setMore({ key: resultsKey, visible: shown + PAGE_SIZE })}>
            Show More
          </Button>
        )}
      </div>
    </div>
  )
}
