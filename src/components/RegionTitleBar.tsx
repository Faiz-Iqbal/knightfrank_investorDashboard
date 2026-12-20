import { REGIONS } from '@/data/regions'
import { Label } from '@/components/ui/label'
import { regionLabel } from '@/lib/regionLabel'

interface Props {
  regionName: string
  regionSlug: string
  countries: string[]
  country: string | undefined
  onRegionChange: (slug: string) => void
  onCountryChange: (country: string | undefined) => void
}

const selectClass =
  'h-11 min-w-[200px] border border-border-strong bg-white px-3 text-[15px] text-ink transition-colors hover:border-muted'

export function RegionTitleBar({ regionName, regionSlug, countries, country, onRegionChange, onCountryChange }: Props) {
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <h1 className="font-serif text-4xl leading-tight md:text-[44px]">{regionLabel(regionName)}</h1>
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex flex-1 flex-col gap-1.5">
          <Label htmlFor="region-select">Region</Label>
          <select
            id="region-select"
            className={selectClass}
            value={regionSlug}
            onChange={(e) => onRegionChange(e.target.value)}
          >
            {REGIONS.map((r) => (
              <option key={r.slug} value={r.slug}>
                {regionLabel(r.name)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-1 flex-col gap-1.5">
          <Label htmlFor="country-select">Country</Label>
          <select
            id="country-select"
            className={selectClass}
            value={country ?? ''}
            onChange={(e) => onCountryChange(e.target.value || undefined)}
          >
            <option value="">All Countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
