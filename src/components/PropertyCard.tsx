import { Link, useLocation } from 'react-router'
import { ImagePlaceholder } from '@/components/ImagePlaceholder'
import { formatMoney, formatSize, formatYield } from '@/lib/format'
import { propertyHref } from '@/lib/propertyDetail'
import type { Property } from '@/types/property'

const NOT_STATED = 'Not stated'

function priceText(p: Property): string {
  if (p.priceType === 'on-application') return 'On Application'
  return p.askingPrice === null ? NOT_STATED : formatMoney(p.askingPrice, p.currency)
}

function sizeText(p: Property): string {
  if (p.sizeSqm !== null) return formatSize(p.sizeSqm)
  return p.sizeNote ?? NOT_STATED
}

function tenureText(p: Property): string {
  if (p.tenureNote) return p.tenureNote
  if (p.tenure === 'Freehold') return 'Freehold'
  return p.leaseYearsRemaining === null ? 'Leasehold' : `Leasehold, ${p.leaseYearsRemaining} years remaining`
}

function Metric({ label, value, note }: { label: string; value: string; note?: string | null }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="text-[15px] font-semibold text-ink">
        {value}
        {note && <span className="block text-xs font-normal text-muted">{note}</span>}
      </dd>
    </div>
  )
}

export function PropertyCard({ property: p }: { property: Property }) {
  const image = p.images[0]
  const { pathname, search } = useLocation()
  // Opens in a new tab, which has no router state, so the dashboard address travels in the URL.
  const href = propertyHref(p.id, pathname + search)
  return (
    <article className="flex flex-col border border-border bg-white transition-colors hover:border-black">
      {/* A second way to click, not a second link to announce: the name link below is the real one. */}
      <Link to={href} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
        {image ? (
          <img src={image.src} alt={image.alt} loading="lazy" className="aspect-[16/10] w-full object-cover" />
        ) : (
          <ImagePlaceholder label="Image Not Available" className="aspect-[16/10] w-full" />
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-bold leading-snug">
            <Link to={href} target="_blank" rel="noopener noreferrer" className="hover:underline hover:underline-offset-4">
              {p.name}
              <span className="sr-only"> (opens in a new tab)</span>
            </Link>
          </h2>
          <p className="text-sm text-muted">
            {p.city}, {p.country}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
            <span className="min-w-0 border border-border-strong px-2 py-0.5 text-xs text-ink">{p.assetClass}</span>
            {p.confidential && <span className="text-xs font-semibold text-kf-red">Confidential</span>}
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          <div className="flex flex-col gap-0.5">
            <dt className="text-[13px] text-muted">Yield</dt>
            <dd className="font-serif text-3xl leading-none text-ink">
              {p.yieldPct === null ? <span className="text-[15px] font-sans font-semibold">{NOT_STATED}</span> : formatYield(p.yieldPct)}
            </dd>
          </div>
          <Metric
            label="Net Income"
            value={p.netIncome === null ? NOT_STATED : formatMoney(p.netIncome, p.currency)}
            note={p.netIncome === null ? null : p.incomeBasis}
          />
          <Metric label={p.priceType === 'guide' ? 'Guide Price' : 'Asking Price'} value={priceText(p)} />
          <Metric label="Size" value={sizeText(p)} />
        </dl>

        <p className="mt-auto border-t border-border pt-2.5 text-sm text-muted">{tenureText(p)}</p>
      </div>
    </article>
  )
}
