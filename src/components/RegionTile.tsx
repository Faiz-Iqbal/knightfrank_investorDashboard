import { ArrowRight } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { FadeInImage } from '@/components/FadeInImage'
import { ImagePlaceholder } from '@/components/ImagePlaceholder'
import { getRegionBySlug } from '@/data/regions'
import { formatYield } from '@/lib/format'
import { regionLabel } from '@/lib/regionLabel'
import type { RegionStats } from '@/lib/regionStats'
import { cn } from '@/lib/utils'

interface Props {
  stats: RegionStats
  /** Step in the entrance stagger: the tile waits this many --motion-stagger steps before rising in. */
  entryIndex: number
}

export function RegionTile({ stats, entryIndex }: Props) {
  const { region, slug, count, minYield, maxYield } = stats
  const image = getRegionBySlug(slug)?.image
  const [imageFailed, setImageFailed] = useState(false)
  // Same once-only entrance as the property cards: the class comes off when the tile's own rise-in ends,
  // so a later re-render or reorder can never restart it.
  const [entered, setEntered] = useState(false)
  return (
    // The tile is the link, so keyboard focus is on the tile itself (group-focus-visible); a tap never
    // counts as focus-visible, and hover applies only on devices that can hover, so touch never zooms.
    <Link
      to={`/region/${slug}`}
      className={cn(
        'group @container flex flex-col border border-border bg-white transition-colors hover:border-primary',
        !entered && 'animate-rise-in stagger',
      )}
      style={entered ? undefined : ({ '--i': entryIndex } as CSSProperties)}
      // Only the tile's own entrance: the photo's fade is a transition, but any animation inside would bubble here.
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setEntered(true)
      }}
    >
      {/* Fixed 3:2 on smaller screens; on desktop it fills whatever height the row gives it.
          The photo is absolutely positioned so it can never make the row taller. overflow-hidden keeps
          the zoom inside the frame; ivory shows while the photo loads. */}
      <div className="relative aspect-[3/2] w-full overflow-hidden bg-surface fit:aspect-auto fit:min-h-0 fit:flex-1">
        {image && !imageFailed ? (
          <FadeInImage
            src={image}
            alt={regionLabel(region)}
            decoding="async"
            onError={() => setImageFailed(true)}
            className="absolute inset-0 size-full object-cover group-hover:scale-(--motion-zoom) group-focus-visible:scale-(--motion-zoom)"
          />
        ) : (
          <ImagePlaceholder label="Region Image" className="absolute inset-0" />
        )}
      </div>
      {/* Pressed: the text area turns ivory. */}
      <div className="flex flex-col gap-3 px-5 pb-[22px] pt-5 transition-colors group-active:bg-surface">
        <div className="flex items-center justify-between gap-3">
          {/* Smaller in narrow tiles so "Rest of the World" stays on one line and every image gets the same height */}
          <span className="font-serif text-xl leading-7 @min-[290px]:text-[28px] @min-[290px]:leading-8">{regionLabel(region)}</span>
          <ArrowRight
            className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1 group-focus-visible:translate-x-1"
            aria-hidden="true"
          />
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] leading-[18px] text-muted">
          <span>
            <b className="text-ink">{count}</b> {count === 1 ? 'Opportunity' : 'Opportunities'}
          </span>
          {minYield !== null && maxYield !== null && (
            <span>
              Yields{' '}
              <b className="text-ink">
                {formatYield(minYield)} to {formatYield(maxYield)}
              </b>
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
