import { Link } from 'react-router'
import { FadeInImage } from '@/components/FadeInImage'
import { ImagePlaceholder } from '@/components/ImagePlaceholder'
import { Button } from '@/components/ui/button'
import { textLinkClass } from '@/components/ui/text-link'
import { COMPARE_LIMIT } from '@/lib/compareList'
import { NOT_STATED } from '@/lib/compareTable'
import { formatYield } from '@/lib/format'
import type { Property } from '@/types/property'

const photoClass = 'h-12 w-16 shrink-0'

interface Props {
  /** Favourites that can still be added, newest first. */
  addable: Property[]
  hasFavourites: boolean
  /** True when another tab filled the last place while this was open. */
  full: boolean
  onAdd: (id: string) => void
}

// The inside of the Add Property modal. The page passes live lists in, so a change made in another
// tab shows here at once.
export function AddPropertyList({ addable, hasFavourites, full, onAdd }: Props) {
  if (full) {
    return (
      <p className="text-[15px]">
        {COMPARE_LIMIT} of {COMPARE_LIMIT} added. Remove one to add another.
      </p>
    )
  }

  if (addable.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 text-[15px]">
        <p className="font-bold">{hasFavourites ? 'All Your Favourites Are Added' : 'No Favourites Yet'}</p>
        <p className="text-muted">
          {hasFavourites
            ? 'Every favourite is already in this comparison. To add another property, open it and select Compare.'
            : 'Open a property and select the heart to save it here, or select Compare to add it straight away.'}
        </p>
        <Link to="/regions" className={`${textLinkClass} inline-flex min-h-11 items-center lg:min-h-0`}>
          Browse Regions
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">Choose from your favourites.</p>
      <ul className="flex flex-col">
        {addable.map((p) => (
          <li key={p.id} className="flex items-center gap-3 border-t border-border py-3">
            {/* The name is beside it, so the photo is decoration here. */}
            <div className={`${photoClass} bg-surface`}>
              {p.images[0] ? (
                <FadeInImage src={p.images[0].src} alt="" className={`block object-cover ${photoClass}`} />
              ) : (
                <ImagePlaceholder label="" className={photoClass} />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="wrap-break-word text-[15px] font-semibold leading-snug">{p.name}</p>
              <p className="text-[13px] text-muted">
                {p.city}, {p.country}
              </p>
              <p className="text-[13px]">Yield {p.yieldPct === null ? NOT_STATED : formatYield(p.yieldPct)}</p>
            </div>
            <Button
              variant="secondary"
              className="h-11 px-4"
              aria-label={`Add ${p.name} To Compare`}
              onClick={() => onAdd(p.id)}
            >
              Add
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}
