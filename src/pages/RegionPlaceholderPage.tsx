import { Link, useParams } from 'react-router'
import { getRegionBySlug } from '@/data/regions'

// Temporary stub: the real dashboard is a later phase.
export default function RegionPlaceholderPage() {
  const region = getRegionBySlug(useParams().slug)
  return (
    <main className="flex flex-col items-start gap-4 px-6 py-14 md:px-20">
      <h1 className="font-serif text-4xl">{region ? region.name : 'Region Not Found'}</h1>
      <p className="text-muted">{region ? 'Region dashboard coming next' : 'We could not find that region.'}</p>
      <Link to="/regions" className="font-semibold text-kf-green underline underline-offset-4">
        Back to Regions
      </Link>
    </main>
  )
}
