import { ArrowLeft } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { ActionPanel } from '@/components/ActionPanel'
import { AdvisorDetails } from '@/components/AdvisorDetails'
import { CompareButton } from '@/components/CompareButton'
import { DataLabels } from '@/components/DataLabels'
import { FadeInImage } from '@/components/FadeInImage'
import { FavouriteButton } from '@/components/FavouriteButton'
import { ImagePlaceholder } from '@/components/ImagePlaceholder'
import { KeyMetrics } from '@/components/KeyMetrics'
import { PageContainer } from '@/components/PageContainer'
import { PropertyOverview } from '@/components/PropertyOverview'
import { Button } from '@/components/ui/button'
import { textLinkClass } from '@/components/ui/text-link'
import { isCompareFull } from '@/lib/compareList'
import { backLink } from '@/lib/propertyDetail'
import { usePageTitle } from '@/lib/usePageTitle'
import { useProperties } from '@/lib/useProperties'
import { cn } from '@/lib/utils'
import { useCompareStore } from '@/store/compareStore'
import { useFavouritesStore } from '@/store/favouritesStore'

const pageClass = 'flex flex-col gap-8 py-10'
// Investors screen by numbers first: on desktop a wide crop, capped at 280px, keeps the first row of key
// figures above the fold at 1440 × 900 (measured; 320px left it cut off).
const heroClass = 'aspect-[16/9] w-full object-cover lg:aspect-[21/9] lg:max-h-[280px]'
// The page reveals in four steps, each one --motion-stagger after the last (opacity plus a short rise,
// backwards fill, so nothing is left on the elements afterwards). Written out in full because Tailwind
// only builds classes it can read in the source.
const reveal = {
  title: 'animate-rise-in stagger [--i:0]',
  figures: 'animate-rise-in stagger [--i:1]',
  panel: 'animate-rise-in stagger [--i:2]',
  lower: 'animate-rise-in stagger [--i:3]',
}

export default function PropertyDetailPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { status, properties } = useProperties()
  const property = properties.find((p) => p.id === id)
  // Plain "Property" until there is a name: while loading, on error and for an unknown id.
  usePageTitle(property?.name ?? 'Property')
  // Hooks run before the early returns below, so these read the store for whichever id is in the URL.
  const saved = useFavouritesStore((s) => id !== undefined && s.ids.includes(id))
  const toggleFavourite = useFavouritesStore((s) => s.toggle)
  const added = useCompareStore((s) => id !== undefined && s.ids.includes(id))
  const compareFull = useCompareStore((s) => isCompareFull(s.ids))
  const toggleCompared = useCompareStore((s) => s.toggle)

  // BrowserRouter keeps the old scroll position on navigation, so start each property at the top.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])

  if (status === 'loading') {
    return (
      <main>
        <PageContainer className={pageClass}>
          <div role="status" aria-label="Loading property" className="flex flex-col gap-6">
            <div className="h-12 w-2/3 max-w-[560px] bg-surface" />
            <div className="aspect-[16/9] w-full max-w-[1000px] bg-surface" />
          </div>
        </PageContainer>
      </main>
    )
  }

  if (status === 'error') {
    return (
      <main>
        <PageContainer className={pageClass}>
          <div role="alert" className="flex flex-col items-start gap-4 border border-border bg-surface p-6">
            <p>We could not load this property. Please try again.</p>
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        </PageContainer>
      </main>
    )
  }

  if (!property) {
    return (
      <main>
        <PageContainer className={`${pageClass} items-start`}>
          <h1 className="font-serif text-4xl">Property Not Found</h1>
          <p className="text-muted">We could not find that property.</p>
          <Link to="/regions" className={textLinkClass}>
            Back to Regions
          </Link>
        </PageContainer>
      </main>
    )
  }

  const p = property
  const image = p.images[0]
  const back = backLink(searchParams.get('from'), p.region)

  return (
    <main>
      <PageContainer className={pageClass}>
        {/* Hover: the underline fades in and the arrow steps 2px back, the way the link goes. */}
        <Link
          to={back.href}
          className="group inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-primary underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current lg:min-h-0"
        >
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
          {back.label}
        </Link>

        <div className={cn('flex flex-col gap-2', reveal.title)}>
          {/* Below 640px the buttons take their own row under the city, so a long name keeps the full
              width. Above it they sit beside the name, in the grid's second column, and minmax(0,1fr)
              lets the name wrap instead of pushing them off the row. */}
          <div className="grid grid-cols-[minmax(0,1fr)] gap-y-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-x-4">
            <h1 className="wrap-break-word font-serif text-4xl leading-tight md:text-[44px]">{p.name}</h1>
            <p className="text-muted sm:col-span-2">
              {p.city}, {p.country}
            </p>
            <div className="flex items-center gap-2 pt-1 sm:col-start-2 sm:row-start-1 sm:pt-0">
              <FavouriteButton saved={saved} onToggle={() => toggleFavourite(p.id)} />
              <CompareButton added={added} full={compareFull} onToggle={() => toggleCompared(p.id)} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
            <span className="border border-border-strong px-2 py-0.5 text-xs text-ink">{p.assetClass}</span>
            <span className="text-sm text-muted">{p.subType}</span>
            {p.confidential && <span className="text-xs font-semibold text-kf-red">Confidential</span>}
          </div>
        </div>

        {/* DOM order is the mobile order (panel after the figures); on desktop the grid moves the panel right. */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className={cn('flex min-w-0 flex-col gap-8 lg:col-start-1 lg:row-start-1', reveal.figures)}>
            {image ? (
              // Ivory shows while the photo loads; block, so the wrapper is exactly the photo's height.
              <div className="bg-surface">
                <FadeInImage src={image.src} alt={`${p.name}, ${p.city}`} className={cn('block', heroClass)} />
              </div>
            ) : (
              <ImagePlaceholder label="Image Not Available" className={heroClass} />
            )}
            <KeyMetrics property={p} />
          </div>

          {/* A transform on the sticky wrapper or anything above it would break sticky, so only the
              panel itself (inside the wrapper) animates. */}
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="lg:sticky lg:top-8">
              <ActionPanel key={p.id} property={p} className={reveal.panel} />
            </div>
          </div>

          <div className={cn('flex min-w-0 flex-col gap-10 lg:col-start-1 lg:row-start-2', reveal.lower)}>
            <PropertyOverview property={p} />
            <AdvisorDetails advisor={p.advisor} />
            <DataLabels property={p} />
          </div>
        </div>
      </PageContainer>
    </main>
  )
}
