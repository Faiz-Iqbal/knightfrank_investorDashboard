import { REGIONS } from '@/data/regions'
import type { Property, Region } from '@/types/property'

export interface RegionStats {
  region: Region
  slug: string
  count: number
  /** null when the region has no properties. */
  minYield: number | null
  maxYield: number | null
}

// Computed from the data so tiles can never disagree with the listings.
export function computeRegionStats(properties: Property[]): RegionStats[] {
  return REGIONS.map(({ name, slug }) => {
    const yields = properties.filter((p) => p.region === name).map((p) => p.yieldPct)
    return {
      region: name,
      slug,
      count: yields.length,
      minYield: yields.length ? Math.min(...yields) : null,
      maxYield: yields.length ? Math.max(...yields) : null,
    }
  })
}
