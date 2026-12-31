import { useMemo } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { AssetClassTabs } from '@/components/AssetClassTabs'
import { AssistantPanel } from '@/components/AssistantPanel'
import { ChipRow } from '@/components/ChipRow'
import { FilterRail } from '@/components/FilterRail'
import { FilterSheet } from '@/components/FilterSheet'
import { PageBackLink } from '@/components/PageBackLink'
import { PageContainer } from '@/components/PageContainer'
import { GRID_CLASS } from '@/components/PropertyGrid'
import { PropertyResults } from '@/components/PropertyResults'
import { RegionTitleBar } from '@/components/RegionTitleBar'
import { ResultsToolbar } from '@/components/ResultsToolbar'
import { Button } from '@/components/ui/button'
import { textLinkClass } from '@/components/ui/text-link'
import { getRegionBySlug } from '@/data/regions'
import { regionPath, withFilters } from '@/lib/dashboardUrl'
import { buildFilterChips, buildPageChips, clearRailFilters, removeChip, withRailValues } from '@/lib/filterChips'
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
import { useAssistant } from '@/lib/useAssistant'
import { DESKTOP_QUERY, useMediaQuery } from '@/lib/useMediaQuery'
import { regionLabel } from '@/lib/regionLabel'
import { usePageTitle } from '@/lib/usePageTitle'
import { useProperties } from '@/lib/useProperties'
import { useAssistantStore } from '@/store/assistantStore'

const pageClass = 'flex flex-col gap-6 py-10'

export default function RegionDashboardPage() {
  const { slug } = useParams()
  const region = getRegionBySlug(slug)
  usePageTitle(region ? regionLabel(region.name) : 'Region Not Found')
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { status, properties } = useProperties()

  const filters = useMemo(() => filtersFromSearchParams(searchParams), [searchParams])
  const regionProperties = useMemo(() => getRegionProperties(properties, slug), [properties, slug])
  const results = useMemo(() => applyFilters(regionProperties, filters), [regionProperties, filters])
  const counts = useMemo(() => countByAssetClass(regionProperties, filters), [regionProperties, filters])
  const countries = useMemo(() => listCountries(regionProperties), [regionProperties])
  // Called before the not-found return below, because hooks must run on every render.
  const assistant = useAssistant({ slug: slug ?? '', filters, properties })
  // While the conversation is expanded, what it covers is inert: hidden from Tab and screen readers.
  const covering = useAssistantStore((s) => s.expanded && (s.messages.length > 0 || s.pending !== null))
  const wide = useMediaQuery(DESKTOP_QUERY)

  if (!region || !slug) {
    return (
      <main>
        <PageContainer className={`${pageClass} items-start`}>
          <h1 className="font-serif text-4xl">Region Not Found</h1>
          <p className="text-muted">We could not find that region.</p>
          <Link to="/regions" className={textLinkClass}>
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
  // Apply replaces the rail filters with what the form holds. Country, class, sort and the
  // assistant's city, income-producing and limit are kept. Clear All keeps only country, class and sort.
  const applyRail = (values: RailValues) => setFilters(withRailValues(filters, values))
  const clearAll = () => setFilters(clearRailFilters(filters))

  // Country belongs to one region, so it is dropped; class, sort and other params travel across.
  const changeRegion = (newSlug: string) => {
    navigate(regionPath(newSlug, withFilters(searchParams, { ...filters, country: undefined })))
  }

  const activeTab = ASSET_CLASS_TABS.find((t) => t.value === (filters.assetClass ?? 'all'))
  const activeSlug: AssetClassSlug = activeTab?.slug ?? 'all'
  const chips = buildPageChips(filters)

  return (
    <main>
      {/* No scroll anchoring: when the conversation box appears above the bar on a scrolled page, the
          browser would otherwise scroll by its height to hold the bar still, pushing the box off screen. */}
      <PageContainer className={`${pageClass} [overflow-anchor:none]`}>
      {/* Only the mobile sheet covers the title and tabs; on desktop they stay usable. */}
      <div className="flex flex-col gap-6" inert={covering && !wide}>
        {/* Below 1024px the link's 44px tap area already leaves about 12px under its text, so no extra gap. */}
        <div className="flex flex-col lg:gap-3">
          {/* A fixed address, not browser history: each filter change is a history entry, so going back
              would only undo a filter. */}
          <PageBackLink to="/regions" label="Back to Regions" />
          <RegionTitleBar
            regionName={region.name}
            regionSlug={region.slug}
            countries={countries}
            country={filters.country}
            onRegionChange={changeRegion}
            onCountryChange={(country) => update({ country })}
          />
        </div>

        <AssetClassTabs
          active={activeSlug}
          counts={counts}
          onChange={(tabSlug) =>
            update({ assetClass: ASSET_CLASS_TABS.find((t) => t.slug === tabSlug)?.value ?? 'all' })
          }
        />
      </div>

      <AssistantPanel
        disabled={status !== 'ready'}
        onAsk={assistant.ask}
        onRemoveChip={assistant.removeChip}
        onStartAgain={assistant.startAgain}
      />

      {/* Covered, not removed: the cards keep updating from the URL underneath. */}
      <div className="flex gap-8" inert={covering}>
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
                limited={filters.limit !== undefined}
                onSortChange={(sort) => update({ sort })}
                filterControl={
                  <FilterSheet
                    filters={filters}
                    appliedCount={buildFilterChips(filters).length}
                    onApply={applyRail}
                    onClearAll={clearAll}
                  />
                }
              />
              <ChipRow chips={chips} onRemove={(key) => setFilters(removeChip(filters, key))} />
              {/* No key: the results stay mounted across filter changes, so cards still in the results
                  keep their place and do not animate again. resultsKey resets Show More instead. */}
              <PropertyResults
                properties={results}
                clearHref={`/region/${slug}`}
                resultsKey={`${slug}?${searchParams.toString()}`}
              />
            </>
          )}
        </div>
      </div>
      </PageContainer>
    </main>
  )
}
