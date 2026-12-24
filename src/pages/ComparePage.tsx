import { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router'
import { ComparisonTable } from '@/components/ComparisonTable'
import { PageContainer } from '@/components/PageContainer'
import { RemoveFromCompareButton } from '@/components/RemoveFromCompareButton'
import { Button } from '@/components/ui/button'
import { textLinkClass } from '@/components/ui/text-link'
import { savedProperties } from '@/lib/favourites'
import { COMPARE_PATH, propertyHref } from '@/lib/propertyDetail'
import { TABLET_QUERY, useMediaQuery } from '@/lib/useMediaQuery'
import { usePageTitle } from '@/lib/usePageTitle'
import { useProperties } from '@/lib/useProperties'
import { useCompareStore } from '@/store/compareStore'

export default function ComparePage() {
  usePageTitle('Compare')
  const { status, properties } = useProperties()
  const ids = useCompareStore((s) => s.ids)
  const remove = useCompareStore((s) => s.remove)
  const keepOnly = useCompareStore((s) => s.keepOnly)
  const wide = useMediaQuery(TABLET_QUERY)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const compared = useMemo(() => savedProperties(ids, properties), [ids, properties])

  // Once the data is in, ids that are no longer in it are dropped, so they do not use up a place.
  // Never on an error: missing data is not the same as a missing property.
  useEffect(() => {
    if (status === 'ready' && properties.length > 0) keepOnly(properties.map((p) => p.id))
  }, [status, properties, keepOnly])

  // The pressed button disappears with its column, so focus goes to the heading.
  const removeOne = (id: string) => {
    remove(id)
    headingRef.current?.focus()
  }

  // The list is in memory from the first render, so the count is known before the data loads.
  const count = status === 'ready' ? compared.length : ids.length
  const sideBySide = wide && count > 1
  const only = compared[0]

  return (
    <main>
      <PageContainer className="flex flex-col gap-8 py-10">
        <div className="flex animate-rise-in flex-col gap-4">
          <h1 ref={headingRef} tabIndex={-1} className="font-serif text-4xl leading-tight md:text-[44px]">
            Compare
          </h1>
          {count > 0 && (
            <p aria-live="polite">
              <b>
                {count} {count === 1 ? 'Opportunity' : 'Opportunities'}
              </b>
              {sideBySide && ' side by side'}
            </p>
          )}
        </div>

        {count === 0 && (
          <div className="flex flex-col items-start gap-3 border border-border bg-surface p-8">
            <p className="text-lg font-bold">Nothing to Compare Yet</p>
            <p className="text-muted">Open a property and select Compare to add it here.</p>
            <Link to="/regions" className={textLinkClass}>
              Browse Regions
            </Link>
          </div>
        )}

        {count > 0 && status === 'loading' && (
          <div role="status" aria-label="Loading compared properties" className="h-[420px] bg-surface" />
        )}

        {count > 0 && status === 'error' && (
          <div role="alert" className="flex flex-col items-start gap-4 border border-border bg-surface p-6">
            <p>We could not load your compared properties. Please try again.</p>
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        )}

        {count === 1 && status === 'ready' && (
          <div className="flex flex-col items-start gap-6 border border-border bg-surface p-8">
            <div className="flex w-full items-start justify-between gap-4">
              <div className="min-w-0">
                <Link to={propertyHref(only.id, COMPARE_PATH)} className={`${textLinkClass} wrap-break-word text-lg`}>
                  {only.name}
                </Link>
                <p className="pt-1 text-sm text-muted">
                  {only.city}, {only.country}
                </p>
              </div>
              <RemoveFromCompareButton name={only.name} onRemove={() => removeOne(only.id)} className="-mt-2 -mr-3.5" />
            </div>
            <div className="flex flex-col items-start gap-3">
              <p className="text-muted">
                A comparison needs at least two properties. Open another property and select Compare.
              </p>
              <Link to="/regions" className={textLinkClass}>
                Browse Regions
              </Link>
            </div>
          </div>
        )}

        {sideBySide && status === 'ready' && <ComparisonTable properties={compared} onRemove={removeOne} />}

        {/* Phones: a simple list of names until they get their own layout. */}
        {!wide && count > 1 && status === 'ready' && (
          <ul className="flex flex-col gap-3">
            {compared.map((p) => (
              <li key={p.id}>
                <Link
                  to={propertyHref(p.id, COMPARE_PATH)}
                  className={`${textLinkClass} inline-flex min-h-11 items-center`}
                >
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PageContainer>
    </main>
  )
}
