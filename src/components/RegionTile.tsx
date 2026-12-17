import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { ImagePlaceholder } from '@/components/ImagePlaceholder'
import { formatYield } from '@/lib/format'
import type { RegionStats } from '@/lib/regionStats'

export function RegionTile({ stats }: { stats: RegionStats }) {
  const { region, slug, count, minYield, maxYield } = stats
  return (
    <Link
      to={`/region/${slug}`}
      className="group flex flex-col border border-border bg-white transition-colors hover:border-kf-green"
    >
      <ImagePlaceholder label="Region Image" className="aspect-[3/2] w-full" />
      <div className="flex flex-col gap-3 px-5 pb-[22px] pt-5">
        <div className="flex items-center justify-between gap-3">
          <span className="font-serif text-[28px] leading-8">{region}</span>
          <ArrowRight className="size-5 shrink-0 text-kf-green" aria-hidden="true" />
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
