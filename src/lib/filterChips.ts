// Chips for the applied filters. Region, country, tab and sort have their own controls, so no chips.
import type { RailValues } from '@/lib/filterForm'
import type { PropertyFilters } from '@/lib/filters'

export type ChipKey = 'price' | 'yield' | 'income' | 'size' | 'tenure-freehold' | 'tenure-leasehold'

export interface FilterChip {
  key: ChipKey
  label: string
}

const num = (n: number) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(n)

// "min to max", "min and above" or "up to max", with the unit placed by the caller.
function range(min: number | undefined, max: number | undefined, fmt: (n: number) => string): string {
  if (min !== undefined && max !== undefined) return `${fmt(min)} to ${fmt(max)}`
  if (min !== undefined) return `${fmt(min)} and above`
  return `Up to ${fmt(max as number)}`
}

export function buildFilterChips(f: PropertyFilters): FilterChip[] {
  const chips: FilterChip[] = []

  if (f.minPrice !== undefined || f.maxPrice !== undefined) {
    // Unit goes on the number, so "USD 50m to 150m" reads as one figure pair.
    const label =
      f.minPrice !== undefined && f.maxPrice !== undefined
        ? `USD ${num(f.minPrice)}m to ${num(f.maxPrice)}m`
        : range(f.minPrice, f.maxPrice, (n) => `USD ${num(n)}m`)
    chips.push({ key: 'price', label: `Price: ${label}` })
  }
  if (f.minYield !== undefined || f.maxYield !== undefined) {
    const label =
      f.minYield !== undefined && f.maxYield !== undefined
        ? `${num(f.minYield)}% to ${num(f.maxYield)}%`
        : range(f.minYield, f.maxYield, (n) => `${num(n)}%`)
    chips.push({ key: 'yield', label: `Yield: ${label}` })
  }
  if (f.tenure?.includes('Freehold')) chips.push({ key: 'tenure-freehold', label: 'Freehold' })
  if (f.tenure?.includes('Leasehold')) chips.push({ key: 'tenure-leasehold', label: 'Leasehold' })
  if (f.minNetIncome !== undefined) {
    chips.push({ key: 'income', label: `Net Income: USD ${num(f.minNetIncome)}m and above` })
  }
  if (f.minSize !== undefined || f.maxSize !== undefined) {
    const label =
      f.minSize !== undefined && f.maxSize !== undefined
        ? `${num(f.minSize)} to ${num(f.maxSize)} sqm`
        : f.minSize !== undefined
          ? `${num(f.minSize)} sqm and above`
          : `Up to ${num(f.maxSize as number)} sqm`
    chips.push({ key: 'size', label: `Size: ${label}` })
  }
  return chips
}

/** The page's chip row also shows the filters only the assistant can set. */
export type PageChipKey = ChipKey | 'city' | 'incomeProducing' | 'limit'

export interface PageChip {
  key: PageChipKey
  label: string
}

export function buildPageChips(f: PropertyFilters): PageChip[] {
  const chips: PageChip[] = []
  if (f.city) chips.push({ key: 'city', label: `City: ${f.city}` })
  chips.push(...buildFilterChips(f))
  if (f.incomeProducing) chips.push({ key: 'incomeProducing', label: 'Income-Producing Only' })
  if (f.limit !== undefined) chips.push({ key: 'limit', label: `Top ${f.limit}` })
  return chips
}

// Income-producing counts: a record with no stated income is hidden by it, like a numeric bound.
const FIGURE_KEYS: readonly PageChipKey[] = ['price', 'yield', 'income', 'size', 'incomeProducing']

/** Chips that hide records with a missing figure. */
export const isNumericChip = (chip: PageChip) => FIGURE_KEYS.includes(chip.key)

/** Returns new filters without the filter behind one chip. */
export function removeChip(f: PropertyFilters, key: PageChipKey): PropertyFilters {
  const next = { ...f }
  switch (key) {
    case 'city':
    case 'incomeProducing':
    case 'limit':
      delete next[key]
      break
    case 'price':
      delete next.minPrice
      delete next.maxPrice
      break
    case 'yield':
      delete next.minYield
      delete next.maxYield
      break
    case 'income':
      delete next.minNetIncome
      break
    case 'size':
      delete next.minSize
      delete next.maxSize
      break
    case 'tenure-freehold':
    case 'tenure-leasehold': {
      const gone = key === 'tenure-freehold' ? 'Freehold' : 'Leasehold'
      const left = (f.tenure ?? []).filter((t) => t !== gone)
      if (left.length > 0) next.tenure = left
      else delete next.tenure
      break
    }
  }
  return next
}

/**
 * Clear All: keeps country, asset class and sort, which have their own controls. Everything else
 * goes, including the city, income-producing and limit the assistant set.
 */
export function clearRailFilters(f: PropertyFilters): PropertyFilters {
  return withoutUndefined({ sort: f.sort, country: f.country, assetClass: f.assetClass })
}

/**
 * Apply: the rail's values replace the rail filters. City, income-producing and limit are not in
 * the rail, so the user cannot see them there; Apply keeps them rather than dropping them unseen.
 */
export function withRailValues(f: PropertyFilters, values: RailValues): PropertyFilters {
  return withoutUndefined({
    ...clearRailFilters(f),
    city: f.city,
    incomeProducing: f.incomeProducing,
    limit: f.limit,
    ...values,
  })
}

function withoutUndefined(f: PropertyFilters): PropertyFilters {
  return Object.fromEntries(Object.entries(f).filter(([, v]) => v !== undefined)) as PropertyFilters
}
