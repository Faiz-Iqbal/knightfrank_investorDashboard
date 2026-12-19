import { useMemo } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { AssetClassTabs } from '@/components/AssetClassTabs'
import { ChipRow } from '@/components/ChipRow'
import { FilterRail } from '@/components/FilterRail'
import { FilterSheet } from '@/components/FilterSheet'
import { PageContainer } from '@/components/PageContainer'
import { GRID_CLASS } from '@/components/PropertyGrid'
import { PropertyResults } from '@/components/PropertyResults'
import { RegionTitleBar } from '@/components/RegionTitleBar'
import { ResultsToolbar } from '@/components/ResultsToolbar'
import { Button } from '@/components/ui/button'
import { getRegionBySlug } from '@/data/regions'
import { withFilters } from '@/lib/dashboardUrl'
import { buildFilterChips, clearRailFilters, removeChip } from '@/lib/filterChips'
import type { RailValues } from '@/lib/filterForm'
import {
  applyFilters,
  ASSET_CLASS_TABS,
  countByAssetClass,
  filtersFromSearchParams,
  getRegionProperties,
  listCountries,
  type AssetClassSlug,
  type PropertyFilters,
} from '@/lib/filters'
import { useProperties } from '@/lib/useProperties'

const pageClass = 'flex flex-col gap-6 py-10'

export default function RegionDashboardPage() {
  const { slug } = useParams()
  const region = getRegionBySlug(slug)
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { status, properties } = useProperties()

  const filters = useMemo(() => filtersFromSearchParams(searchParams), [searchParams])
  const regionProperties = useMemo(() => getRegionProperties(properties, slug), [properties, slug])
  const results = useMemo(() => applyFilters(regionProperties, filters), [regionProperties, filters])
  const counts = useMemo(() => countByAssetClass(regionProperties, filters), [regionProperties, filters])
  const countries = useMemo(() => listCountries(regionProperties), [regionProperties])

  if (!region || !slug) {
    return (
      <main>
        <PageContainer className={`${pageClass} items-start`}>
          <h1 className="font-serif text-4xl">Region Not Found</h1>
          <p className="text-muted">We could not find that region.</p>
          <Link to="/regions" className="font-semibold text-primary underline underline-offset-4">
            Back to Regions
          </Link>
        </PageContainer>
      </main>
    )
  }

  // One field changes, the rest of the query string is kept. A new history entry each time, so Back works.
  const update = (patch: Partial<PropertyFilters>) =>
    setSearchParams(withFilters(searchParams, { ...filters, ...patch }))

  const setFilters = (next: PropertyFilters) => setSearchParams(withFilters(searchParams, next))
  // Apply replaces all rail filters with what the form holds; country, class and sort are kept.
  const applyRail = (values: RailValues) => setFilters({ ...clearRailFilters(filters), ...values })
  const clearAll = () => setFilters(clearRailFilters(filters))

  // Country belongs to one region, so it is dropped; class, sort and other params travel across.
  const changeRegion = (newSlug: string) => {
    const query = withFilters(searchParams, { ...filters, country: undefined }).toString()
    navigate(`/region/${newSlug}${query ? `?${query}` : ''}`)
  }

  const activeTab = ASSET_CLASS_TABS.find((t) => t.value === (filters.assetClass ?? 'all'))
  const activeSlug: AssetClassSlug = activeTab?.slug ?? 'all'
  const chips = buildFilterChips(filters)

  return (
    <main>
      <PageContainer className={pageClass}>
      <RegionTitleBar
        regionName={region.name}
        regionSlug={region.slug}
        countries={countries}
        country={filters.country}
        onRegionChange={changeRegion}
        onCountryChange={(country) => update({ country })}
      />

      <AssetClassTabs
        active={activeSlug}
        counts={counts}
        onChange={(tabSlug) =>
          update({ assetClass: ASSET_CLASS_TABS.find((t) => t.slug === tabSlug)?.value ?? 'all' })
        }
      />

      <div className="flex gap-8">
        <aside className="hidden w-[260px] shrink-0 lg:block" aria-label="Filters">
          <FilterRail
            key={searchParams.toString()}
            filters={filters}
            onApply={applyRail}
            onClearAll={clearAll}
          />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {status === 'loading' && (
            <div role="status" aria-label="Loading opportunities" className={GRID_CLASS}>
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="h-[420px] bg-surface" />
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

          {status === 'ready' && (
            <>
              <ResultsToolbar
                count={results.length}
                regionName={region.name}
                country={filters.country}
                assetClassLabel={activeSlug === 'all' ? undefined : activeTab?.label}
                sort={filters.sort}
                onSortChange={(sort) => update({ sort })}
                filterControl={
                  <FilterSheet
                    filters={filters}
                    appliedCount={chips.length}
                    onApply={applyRail}
                    onClearAll={clearAll}
                  />
                }
              />
              <ChipRow chips={chips} onRemove={(key) => setFilters(removeChip(filters, key))} />
              <PropertyResults
                key={`${slug}?${searchParams.toString()}`}
                properties={results}
                clearHref={`/region/${slug}`}
              />
            </>
          )}
        </div>
      </div>
      </PageContainer>
    </main>
  )
}
