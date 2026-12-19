import { filtersToSearchParams, type PropertyFilters } from '@/lib/filters'

// Every key filtersToSearchParams can write. Found by writing a filter object with every field set,
// so this list can never drift from filters.ts.
const FILTER_KEYS = [
  ...filtersToSearchParams({
    country: 'x',
    city: 'x',
    assetClass: 'Retail',
    minPrice: 1,
    maxPrice: 1,
    minYield: 1,
    maxYield: 1,
    minNetIncome: 1,
    minSize: 1,
    maxSize: 1,
    tenure: ['Freehold'],
    incomeProducing: true,
    sort: 'price-asc',
    limit: 1,
  }).keys(),
]

/** "/region/uk?class=offices", or "/region/uk" when there is no query. */
export function regionPath(slug: string, params: URLSearchParams): string {
  const query = params.toString()
  return `/region/${slug}${query ? `?${query}` : ''}`
}

/** Replaces the filter params in a query string and keeps every other param (e.g. search text). */
export function withFilters(current: URLSearchParams, next: PropertyFilters): URLSearchParams {
  const out = new URLSearchParams(current)
  for (const key of FILTER_KEYS) out.delete(key)
  for (const [key, value] of filtersToSearchParams(next)) out.set(key, value)
  return out
}
