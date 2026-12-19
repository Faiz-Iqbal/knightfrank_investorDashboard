// The one place that filters and sorts properties. The filter rail and the assistant parser both
// produce a PropertyFilters object and hand it here, so they can never disagree.
import { getRegionBySlug } from '@/data/regions'
import type { AssetClass, Property, Tenure } from '@/types/property'

export type SortKey = 'yield-desc' | 'price-asc' | 'price-desc' | 'income-desc' | 'size-desc'

export type AssetClassSlug =
  | 'all'
  | 'industrial-logistics-data-centres'
  | 'retail'
  | 'offices'
  | 'hotels'
  | 'mixed-use'
  | 'other'

/**
 * Every field is optional except sort: a missing field means "no filter".
 * Price and net income are in USD millions, the unit of the filter boxes and the URL.
 * New fields (city, exclusions, limit) can be added later as more optional fields.
 */
export interface PropertyFilters {
  country?: string
  /** 'all' is a UI value, not a data value. */
  assetClass?: AssetClass | 'all'
  minPrice?: number
  maxPrice?: number
  minYield?: number
  maxYield?: number
  minNetIncome?: number
  minSize?: number
  maxSize?: number
  /** Allowed tenures. An empty list means any tenure. */
  tenure?: Tenure[]
  sort: SortKey
}

export const DEFAULT_FILTERS: PropertyFilters = { sort: 'yield-desc' }

export const ASSET_CLASS_TABS: readonly { slug: AssetClassSlug; label: string; value: AssetClass | 'all' }[] = [
  { slug: 'all', label: 'All Assets', value: 'all' },
  {
    slug: 'industrial-logistics-data-centres',
    label: 'Industrial, Logistics & Data Centres',
    value: 'Industrial, Logistics & Data Centres',
  },
  { slug: 'retail', label: 'Retail', value: 'Retail' },
  { slug: 'offices', label: 'Offices', value: 'Offices' },
  { slug: 'hotels', label: 'Hotels', value: 'Hotels' },
  { slug: 'mixed-use', label: 'Mixed Use', value: 'Mixed Use' },
  { slug: 'other', label: 'Other', value: 'Other' },
]

export const SORT_KEYS: readonly SortKey[] = ['yield-desc', 'price-asc', 'price-desc', 'income-desc', 'size-desc']

const TENURES: readonly Tenure[] = ['Freehold', 'Leasehold']

const toMillions = (usd: number | null) => (usd === null ? null : usd / 1_000_000)

// Bounds are inclusive. An active bound rejects null, because "not stated" is not zero
// and we cannot say whether it would pass.
function inRange(value: number | null, min?: number, max?: number): boolean {
  if (min === undefined && max === undefined) return true
  if (value === null) return false
  if (min !== undefined && value < min) return false
  if (max !== undefined && value > max) return false
  return true
}

export function matchesFilters(p: Property, f: PropertyFilters): boolean {
  if (f.country && p.country !== f.country) return false
  if (f.assetClass && f.assetClass !== 'all' && p.assetClass !== f.assetClass) return false
  if (f.tenure && f.tenure.length > 0 && !f.tenure.includes(p.tenure)) return false
  return (
    inRange(toMillions(p.askingPriceUSD), f.minPrice, f.maxPrice) &&
    inRange(p.yieldPct, f.minYield, f.maxYield) &&
    inRange(toMillions(p.netIncomeUSD), f.minNetIncome) &&
    inRange(p.sizeSqm, f.minSize, f.maxSize)
  )
}

const SORTS: Record<SortKey, { value: (p: Property) => number | null; ascending: boolean }> = {
  'yield-desc': { value: (p) => p.yieldPct, ascending: false },
  'price-asc': { value: (p) => p.askingPriceUSD, ascending: true },
  'price-desc': { value: (p) => p.askingPriceUSD, ascending: false },
  'income-desc': { value: (p) => p.netIncomeUSD, ascending: false },
  'size-desc': { value: (p) => p.sizeSqm, ascending: false },
}

/** Returns a new array. Records missing the sorted figure always go last; ties go by name. */
export function sortProperties(properties: Property[], sort: SortKey): Property[] {
  const { value, ascending } = SORTS[sort]
  return [...properties].sort((a, b) => {
    const va = value(a)
    const vb = value(b)
    if (va !== vb) {
      if (va === null) return 1
      if (vb === null) return -1
      return ascending ? va - vb : vb - va
    }
    return a.name.localeCompare(b.name, 'en')
  })
}

export function applyFilters(properties: Property[], f: PropertyFilters): Property[] {
  return sortProperties(
    properties.filter((p) => matchesFilters(p, f)),
    f.sort,
  )
}

/** Count per tab, with every other filter applied but the asset class itself ignored. */
export function countByAssetClass(properties: Property[], f: PropertyFilters): Record<AssetClassSlug, number> {
  const matching = properties.filter((p) => matchesFilters(p, { ...f, assetClass: 'all' }))
  const counts = {} as Record<AssetClassSlug, number>
  for (const tab of ASSET_CLASS_TABS) {
    counts[tab.slug] = tab.value === 'all' ? matching.length : matching.filter((p) => p.assetClass === tab.value).length
  }
  return counts
}

/** The region comes from the path, not the filter object. Unknown slugs give an empty list. */
export function getRegionProperties(properties: Property[], slug: string | undefined): Property[] {
  const region = getRegionBySlug(slug)
  return region ? properties.filter((p) => p.region === region.name) : []
}

/** Countries present in a set of properties, for the Country dropdown. */
export function listCountries(properties: Property[]): string[] {
  return [...new Set(properties.map((p) => p.country))].sort((a, b) => a.localeCompare(b, 'en'))
}

// URL query params. Anything invalid is ignored rather than thrown, because people edit URLs.

const NUMBER_PARAMS = [
  ['minPrice', 'minPrice'],
  ['maxPrice', 'maxPrice'],
  ['minYield', 'minYield'],
  ['maxYield', 'maxYield'],
  ['minIncome', 'minNetIncome'],
  ['minSize', 'minSize'],
  ['maxSize', 'maxSize'],
] as const

function parseNumber(raw: string | null): number | undefined {
  if (raw === null || raw.trim() === '') return undefined
  const n = Number(raw)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

export function filtersFromSearchParams(params: URLSearchParams): PropertyFilters {
  const f: PropertyFilters = { ...DEFAULT_FILTERS }

  const country = params.get('country')?.trim()
  if (country) f.country = country

  const tab = ASSET_CLASS_TABS.find((t) => t.slug === params.get('class'))
  if (tab && tab.value !== 'all') f.assetClass = tab.value

  for (const [param, field] of NUMBER_PARAMS) {
    const n = parseNumber(params.get(param))
    if (n !== undefined) f[field] = n
  }

  const tenureWords = (params.get('tenure') ?? '').toLowerCase().split(',')
  const tenure = TENURES.filter((t) => tenureWords.includes(t.toLowerCase()))
  if (tenure.length > 0) f.tenure = tenure

  const sort = SORT_KEYS.find((s) => s === params.get('sort'))
  if (sort) f.sort = sort

  return f
}

/** Leaves out anything equal to its default, so a fresh dashboard has a clean URL. */
export function filtersToSearchParams(f: PropertyFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (f.country) params.set('country', f.country)

  const tab = ASSET_CLASS_TABS.find((t) => t.value === f.assetClass)
  if (tab && tab.slug !== 'all') params.set('class', tab.slug)

  for (const [param, field] of NUMBER_PARAMS) {
    const n = f[field]
    if (n !== undefined) params.set(param, String(n))
  }

  const tenure = TENURES.filter((t) => f.tenure?.includes(t))
  if (tenure.length > 0) params.set('tenure', tenure.map((t) => t.toLowerCase()).join(','))

  if (f.sort !== DEFAULT_FILTERS.sort) params.set('sort', f.sort)
  return params
}
