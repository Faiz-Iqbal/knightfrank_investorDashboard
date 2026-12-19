import { ArrowLeft } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { ActionPanel } from '@/components/ActionPanel'
import { AdvisorDetails } from '@/components/AdvisorDetails'
import { DataLabels } from '@/components/DataLabels'
import { ImagePlaceholder } from '@/components/ImagePlaceholder'
import { KeyMetrics } from '@/components/KeyMetrics'
import { PageContainer } from '@/components/PageContainer'
import { PropertyOverview } from '@/components/PropertyOverview'
import { Button } from '@/components/ui/button'
import { backHref } from '@/lib/propertyDetail'
import { useProperties } from '@/lib/useProperties'

const pageClass = 'flex flex-col gap-8 py-10'
const textLink = 'font-semibold text-primary underline underline-offset-4'
// Investors screen by numbers first: on desktop a wide crop, capped at 280px, keeps the first row of key
// figures above the fold at 1440 × 900 (measured; 320px left it cut off).
const heroClass = 'aspect-[16/9] w-full object-cover lg:aspect-[21/9] lg:max-h-[280px]'

export default function PropertyDetailPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { status, properties } = useProperties()
  const property = properties.find((p) => p.id === id)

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
          <Link to="/regions" className={textLink}>
            Back to Regions
          </Link>
        </PageContainer>
      </main>
    )
  }

  const p = property
  const image = p.images[0]

  return (
    <main>
      <PageContainer className={pageClass}>
        <Link
          to={backHref(searchParams.get('from'), p.region)}
          className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-primary lg:min-h-0"
        >
          <ArrowLeft className="size-4" strokeWidth={1.5} aria-hidden="true" />
          Back to Results
        </Link>

        <div className="flex flex-col gap-2">
          <h1 className="font-serif text-4xl leading-tight md:text-[44px]">{p.name}</h1>
          <p className="text-muted">
            {p.city}, {p.country}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
            <span className="border border-border-strong px-2 py-0.5 text-xs text-ink">{p.assetClass}</span>
            <span className="text-sm text-muted">{p.subType}</span>
            {p.confidential && <span className="text-xs font-semibold text-kf-red">Confidential</span>}
          </div>
        </div>

        {/* DOM order is the mobile order (panel after the figures); on desktop the grid moves the panel right. */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex min-w-0 flex-col gap-8 lg:col-start-1 lg:row-start-1">
            {image ? (
              <img src={image.src} alt={`${p.name}, ${p.city}`} className={heroClass} />
            ) : (
              <ImagePlaceholder label="Image Not Available" className={heroClass} />
            )}
            <KeyMetrics property={p} />
          </div>

          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="lg:sticky lg:top-8">
              <ActionPanel key={p.id} property={p} />
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-10 lg:col-start-1 lg:row-start-2">
            <PropertyOverview property={p} />
            <AdvisorDetails advisor={p.advisor} />
            <DataLabels property={p} />
          </div>
        </div>
      </PageContainer>
    </main>
  )
}
