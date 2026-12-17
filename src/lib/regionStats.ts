import { REGIONS } from '@/data/regions'
import type { Property, Region } from '@/types/property'

export interface PropertySummary {
  count: number
  /** Yield figures are null when no property states a yield. */
  minYield: number | null
  maxYield: number | null
  averageYield: number | null
  /** In USD so currencies can be added together. null when no property states a price. */
  totalAskingUSD: number | null
}

export interface RegionStats extends PropertySummary {
  region: Region
  slug: string
}

const isStated = (value: number | null): value is number => value !== null
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

// Missing figures are skipped, not counted as zero, which would drag the average down.
export function summarise(properties: Property[]): PropertySummary {
  const yields = properties.map((p) => p.yieldPct).filter(isStated)
  const prices = properties.map((p) => p.askingPriceUSD).filter(isStated)
  return {
    count: properties.length,
    minYield: yields.length ? Math.min(...yields) : null,
    maxYield: yields.length ? Math.max(...yields) : null,
    averageYield: yields.length ? sum(yields) / yields.length : null,
    totalAskingUSD: prices.length ? sum(prices) : null,
  }
}

// Computed from the data so tiles can never disagree with the listings.
export function computeRegionStats(properties: Property[]): RegionStats[] {
  return REGIONS.map(({ name, slug }) => ({
    region: name,
    slug,
    ...summarise(properties.filter((p) => p.region === name)),
  }))
}
