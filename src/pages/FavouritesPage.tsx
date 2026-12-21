import { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router'
import { PageContainer } from '@/components/PageContainer'
import { GRID_CLASS, PropertyGrid } from '@/components/PropertyGrid'
import { Button } from '@/components/ui/button'
import { textLinkClass } from '@/components/ui/text-link'
import { savedProperties } from '@/lib/favourites'
import { usePageTitle } from '@/lib/usePageTitle'
import { useProperties } from '@/lib/useProperties'
import { useFavouritesStore } from '@/store/favouritesStore'
import type { Property } from '@/types/property'

const PAGE_SIZE = 12
// The most skeleton blocks shown while loading: enough to fill the first screen.
const SKELETON_MAX = 6
// 44px below 1024px for touch, like the other text buttons.
const textButtonClass = 'min-h-11 self-start lg:min-h-0'
// Remove: red text and a thin red border (an allowed use of red). Red on the stone pressed colour is
// only 4.0:1, so pressed turns the text ink. h-auto keeps the card the same height.
const removeClass = `${textButtonClass} h-auto px-3 border-kf-red text-kf-red active:text-ink`

export default function FavouritesPage() {
  usePageTitle('Favourites | Knight Frank Global Investment Portal')
  const { status, properties } = useProperties()
  const ids = useFavouritesStore((s) => s.ids)
  const remove = useFavouritesStore((s) => s.remove)
  const clear = useFavouritesStore((s) => s.clear)
  const keepOnly = useFavouritesStore((s) => s.keepOnly)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const saved = useMemo(() => savedProperties(ids, properties), [ids, properties])

  // Once the data is in, saved ids that are no longer in it are dropped, so the header count matches
  // this page. Never on an error: missing data is not the same as a missing property.
  useEffect(() => {
    if (status === 'ready' && properties.length > 0) keepOnly(properties.map((p) => p.id))
  }, [status, properties, keepOnly])

  // The pressed button disappears with its card, so focus goes to the heading, which reads the new count.
  const removeOne = (id: string) => {
    remove(id)
    headingRef.current?.focus()
  }
  const clearAll = () => {
    clear()
    headingRef.current?.focus()
  }

  // The saved list is in memory from the first render, so the count is known before the data loads.
  const count = status === 'ready' ? saved.length : ids.length

  return (
    <main>
      <PageContainer className="flex flex-col gap-8 py-10">
        <div className="flex flex-col gap-4">
          <h1 ref={headingRef} tabIndex={-1} className="font-serif text-4xl leading-tight md:text-[44px]">
            Favourites
          </h1>
          {count > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p aria-live="polite">
                <b>
                  {count} Saved {count === 1 ? 'Opportunity' : 'Opportunities'}
                </b>{' '}
                across all regions
              </p>
              <Button variant="text" className={textButtonClass} onClick={clearAll}>
                Clear All
              </Button>
            </div>
          )}
        </div>

        {count === 0 && (
          <div className="flex flex-col items-start gap-3 border border-border bg-surface p-8">
            <p className="text-lg font-bold">No Favourites Yet</p>
            <p className="text-muted">Open a property and select the heart to save it.</p>
            <Link to="/regions" className={textLinkClass}>
              Browse Regions
            </Link>
          </div>
        )}

        {count > 0 && status === 'loading' && (
          <div role="status" aria-label="Loading favourites" className={GRID_CLASS}>
            {Array.from({ length: Math.min(count, SKELETON_MAX) }, (_, i) => (
              <div key={i} className="h-[420px] bg-surface" />
            ))}
          </div>
        )}

        {count > 0 && status === 'error' && (
          <div role="alert" className="flex flex-col items-start gap-4 border border-border bg-surface p-6">
            <p>We could not load your favourites. Please try again.</p>
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        )}

        {count > 0 && status === 'ready' && (
          <PropertyGrid
            properties={saved}
            batchSize={PAGE_SIZE}
            cardFooter={(p: Property) => (
              <Button variant="secondary" className={removeClass} onClick={() => removeOne(p.id)}>
                Remove<span className="sr-only"> {p.name} From Favourites</span>
              </Button>
            )}
          />
        )}
      </PageContainer>
    </main>
  )
}
