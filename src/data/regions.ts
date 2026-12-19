import type { Region } from '@/types/property'

export interface RegionInfo {
  name: Region
  slug: string
  /** Photo in public/images/regions. Optional: the tile shows a placeholder without it. */
  image?: string
}

// Order here is the order of the tiles on the gateway page.
const REGION_NAMES: { name: Region; slug: string }[] = [
  { name: 'Asia', slug: 'asia' },
  { name: 'Australia', slug: 'australia' },
  { name: 'Europe', slug: 'europe' },
  { name: 'UK', slug: 'uk' },
  { name: 'USA', slug: 'usa' },
  { name: 'Africa', slug: 'africa' },
  { name: 'Middle East', slug: 'middle-east' },
  { name: 'Rest of the World', slug: 'rest-of-the-world' },
]

// Each photo is named after its slug: /images/regions/<slug>.webp
export const REGIONS: RegionInfo[] = REGION_NAMES.map((r) => ({ ...r, image: `/images/regions/${r.slug}.webp` }))

export function getRegionBySlug(slug: string | undefined): RegionInfo | undefined {
  return REGIONS.find((r) => r.slug === slug)
}
