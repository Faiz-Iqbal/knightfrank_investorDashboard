import { useEffect, useMemo } from 'react'
import { Link } from 'react-router'
import { PageContainer } from '@/components/PageContainer'
import { Button } from '@/components/ui/button'
import { textLinkClass } from '@/components/ui/text-link'
import { savedProperties } from '@/lib/favourites'
import { propertyHref } from '@/lib/propertyDetail'
import { usePageTitle } from '@/lib/usePageTitle'
import { useProperties } from '@/lib/useProperties'
import { useCompareStore } from '@/store/compareStore'

// A simple shell for now: the side-by-side comparison replaces the list of names.
export default function ComparePage() {
  usePageTitle('Compare')
  const { status, properties } = useProperties()
  const ids = useCompareStore((s) => s.ids)
  const keepOnly = useCompareStore((s) => s.keepOnly)
  const compared = useMemo(() => savedProperties(ids, properties), [ids, properties])

  // Once the data is in, ids that are no longer in it are dropped, so they do not use up a place.
  // Never on an error: missing data is not the same as a missing property.
  useEffect(() => {
    if (status === 'ready' && properties.length > 0) keepOnly(properties.map((p) => p.id))
  }, [status, properties, keepOnly])

  // The list is in memory from the first render, so the count is known before the data loads.
  const count = status === 'ready' ? compared.length : ids.length

  return (
    <main>
      <PageContainer className="flex flex-col gap-8 py-10">
        <div className="flex flex-col gap-4">
          <h1 className="font-serif text-4xl leading-tight md:text-[44px]">Compare</h1>
          {count > 0 && (
            <p aria-live="polite" className="font-bold">
              {count} {count === 1 ? 'Opportunity' : 'Opportunities'}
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
          <div role="status" aria-label="Loading compared properties" className="flex flex-col gap-3">
            {ids.map((id) => (
              <div key={id} className="h-11 max-w-[560px] bg-surface" />
            ))}
          </div>
        )}

        {count > 0 && status === 'error' && (
          <div role="alert" className="flex flex-col items-start gap-4 border border-border bg-surface p-6">
            <p>We could not load your compared properties. Please try again.</p>
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        )}

        {count > 0 && status === 'ready' && (
          <ul className="flex flex-col gap-3">
            {compared.map((p) => (
              <li key={p.id}>
                <Link
                  to={propertyHref(p.id, '/compare')}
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
