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
}

// The page gives this component a `key` built from the region and query string, so the visible
// count starts again at 12 whenever either changes.
export function PropertyResults({ properties, clearHref }: Props) {
  const [visible, setVisible] = useState(PAGE_SIZE)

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
      <PropertyGrid properties={properties.slice(0, shown)} />
      <div className="flex flex-col items-center gap-4 pb-4">
        <p className="text-sm text-muted">
          Showing {shown} of {properties.length}
        </p>
        {shown < properties.length && (
          <Button variant="secondary" onClick={() => setVisible(shown + PAGE_SIZE)}>
            Show More
          </Button>
        )}
      </div>
    </div>
  )
}
