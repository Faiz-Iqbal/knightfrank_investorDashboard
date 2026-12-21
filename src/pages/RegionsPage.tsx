import { useMemo } from 'react'
import { PageContainer } from '@/components/PageContainer'
import { RegionTile } from '@/components/RegionTile'
import { Button } from '@/components/ui/button'
import { REGIONS } from '@/data/regions'
import { computeRegionStats } from '@/lib/regionStats'
import { usePageTitle } from '@/lib/usePageTitle'
import { useProperties } from '@/lib/useProperties'

// On a desktop-sized window the grid becomes two equal rows that fill the leftover height (min 200px each).
const gridClass =
  'grid grid-cols-1 gap-6 min-[560px]:grid-cols-2 min-[1000px]:grid-cols-4 fit:flex-1 fit:grid-rows-[repeat(2,minmax(200px,1fr))]'

export default function RegionsPage() {
  usePageTitle('Regions')
  const { status, properties } = useProperties()
  const stats = useMemo(() => computeRegionStats(properties), [properties])

  return (
    <main className="flex flex-1 flex-col">
      <PageContainer className="flex flex-1 flex-col gap-12 pb-16 pt-14 fit:gap-6 fit:pb-8 fit:pt-8">
      <section className="flex flex-col gap-5 fit:gap-2">
        <h1 className="font-serif text-4xl leading-tight md:text-[56px] md:leading-[60px] fit:whitespace-nowrap fit:text-[44px] fit:leading-[50px]">
          Global Investment Opportunities<span className="text-kf-red">.</span>
        </h1>
        <p className="max-w-[820px] text-lg leading-7 text-muted fit:max-w-none">
          Select a region to explore investment opportunities across the Knight Frank
          network.
        </p>
      </section>

      <section aria-labelledby="regions-heading" className="flex flex-col gap-6 fit:flex-1 fit:gap-4">
        <h2 id="regions-heading" className="text-xl font-bold">
          Choose A Region
        </h2>

        {status === 'loading' && (
          <div className={gridClass} role="status" aria-label="Loading regions">
            {REGIONS.map((r) => (
              // Static, like every skeleton: no looping animation anywhere but the assistant glow.
              <div key={r.slug} className="h-[300px] bg-surface fit:h-auto" />
            ))}
          </div>
        )}

        {status === 'error' && (
          <div role="alert" className="flex flex-col items-start gap-4 border border-border bg-surface p-6">
            <p>We could not load the opportunities. Please try again.</p>
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        )}

        {status === 'ready' && properties.length === 0 && (
          <p className="border border-border bg-surface p-6 text-muted">
            There are no opportunities available at the moment.
          </p>
        )}

        {status === 'ready' && properties.length > 0 && (
          <div className={gridClass}>
            {stats.map((s, i) => (
              <RegionTile key={s.slug} stats={s} entryIndex={i} />
            ))}
          </div>
        )}
      </section>
      </PageContainer>
    </main>
  )
}
