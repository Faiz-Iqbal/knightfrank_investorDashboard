import { useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { FadeInImage } from '@/components/FadeInImage'
import { ImagePlaceholder } from '@/components/ImagePlaceholder'
import { formatSize, formatUSD, formatYield } from '@/lib/format'
import { propertyHref } from '@/lib/propertyDetail'
import { cn } from '@/lib/utils'
import type { Property } from '@/types/property'

const NOT_STATED = 'Not stated'

function priceText(p: Property): string {
  if (p.priceType === 'on-application') return 'On Application'
  return p.askingPriceUSD === null ? NOT_STATED : formatUSD(p.askingPriceUSD)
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

interface Props {
  property: Property
  /** Step in the entrance stagger: the card waits this many --motion-stagger steps before rising in. */
  entryIndex: number
  /** Optional row at the foot of the card (the Favourites page puts Remove here). Not inside a link. */
  footer?: ReactNode
}

export function PropertyCard({ property: p, entryIndex, footer }: Props) {
  const image = p.images[0]
  const { pathname, search } = useLocation()
  // The dashboard address travels in the URL, so Back to Results survives a refresh.
  const href = propertyHref(p.id, pathname + search)
  // The entrance plays once, when the card mounts. Afterwards the animation class comes off: a browser
  // restarts a CSS animation whenever its element is moved, and sorting moves cards that stay in the list.
  const [entered, setEntered] = useState(false)
  return (
    // Hover (devices that can hover) and keyboard focus inside the card both darken the border and
    // zoom the photo slightly; has-focus-visible ignores a tap, so touch never zooms.
    <article
      className={cn(
        'group flex flex-col border border-border bg-white transition-colors hover:border-black has-focus-visible:border-black',
        !entered && 'animate-rise-in stagger',
      )}
      style={entered ? undefined : ({ '--i': entryIndex } as CSSProperties)}
      // Only the card's own entrance: an animation inside the card bubbles up here too and must not end it early.
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setEntered(true)
      }}
    >
      {/* A second way to click, not a second link to announce: the name link below is the real one.
          overflow-hidden keeps the zoom inside the frame; ivory shows while the photo loads, with a
          slow stone pulse over it. The pulse rests invisible, so with its animation off (reduced
          motion) only still ivory is left. The photo is relative so it always paints above the pulse. */}
      <Link
        to={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block overflow-hidden bg-surface"
      >
        {image ? (
          <FadeInImage
            src={image.src}
            alt={image.alt}
            loading="lazy"
            loadingLayer={
              <div aria-hidden="true" className="absolute inset-0 animate-photo-pulse bg-border opacity-0 motion-reduce:animate-none" />
            }
            className="relative aspect-[16/10] w-full object-cover group-hover:scale-(--motion-zoom) group-has-focus-visible:scale-(--motion-zoom)"
          />
        ) : (
          <ImagePlaceholder label="Image Not Available" className="aspect-[16/10] w-full" />
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-bold leading-snug">
            <Link
              to={href}
              className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current"
            >
              {p.name}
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
            value={p.netIncomeUSD === null ? NOT_STATED : formatUSD(p.netIncomeUSD)}
            note={p.netIncomeUSD === null ? null : p.incomeBasis}
          />
          <Metric label={p.priceType === 'guide' ? 'Guide Price' : 'Asking Price'} value={priceText(p)} />
          <Metric label="Size" value={sizeText(p)} />
        </dl>

        <p className="mt-auto border-t border-border pt-2.5 text-sm text-muted">{tenureText(p)}</p>
        {footer}
      </div>
    </article>
  )
}
