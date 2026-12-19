import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ImagePlaceholder } from '@/components/ImagePlaceholder'
import { getRegionBySlug } from '@/data/regions'
import { formatYield } from '@/lib/format'
import type { RegionStats } from '@/lib/regionStats'

export function RegionTile({ stats }: { stats: RegionStats }) {
  const { region, slug, count, minYield, maxYield } = stats
  const image = getRegionBySlug(slug)?.image
  const [imageFailed, setImageFailed] = useState(false)
  return (
    <Link
      to={`/region/${slug}`}
      className="group @container flex flex-col border border-border bg-white transition-colors hover:border-primary"
    >
      {/* Fixed 3:2 on smaller screens; on desktop it fills whatever height the row gives it.
          The photo is absolutely positioned so it can never make the row taller. */}
      <div className="relative aspect-[3/2] w-full overflow-hidden fit:aspect-auto fit:min-h-0 fit:flex-1">
        {image && !imageFailed ? (
          <img
            src={image}
            alt={region}
            decoding="async"
            onError={() => setImageFailed(true)}
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <ImagePlaceholder label="Region Image" className="absolute inset-0" />
        )}
      </div>
      <div className="flex flex-col gap-3 px-5 pb-[22px] pt-5">
        <div className="flex items-center justify-between gap-3">
          {/* Smaller in narrow tiles so "Rest of the World" stays on one line and every image gets the same height */}
          <span className="font-serif text-xl leading-7 @min-[290px]:text-[28px] @min-[290px]:leading-8">{region}</span>
          <ArrowRight className="size-5 shrink-0 text-primary" aria-hidden="true" />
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
