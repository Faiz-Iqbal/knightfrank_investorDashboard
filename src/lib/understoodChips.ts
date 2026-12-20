// The "understood" chips the assistant shows under a reply, so the user can see and correct what it
// read. Rail filters reuse the rail's own chip labels; the rest (region, class, sort...) are added here.
import { buildFilterChips, removeChip, type ChipKey } from '@/lib/filterChips'
import { ASSET_CLASS_TABS, DEFAULT_FILTERS, type PropertyFilters, type SortKey } from '@/lib/filters'
import { formatMoney } from '@/lib/format'
import type { Money } from '@/lib/quantities'
import type { QueryParts } from '@/lib/queryParser'
import { regionLabel } from '@/lib/regionLabel'
import { regionName } from '@/lib/vocabulary'

export type UnderstoodKey = ChipKey | 'region' | 'country' | 'city' | 'assetClass' | 'incomeProducing' | 'sort' | 'limit'

export interface UnderstoodChip {
  key: UnderstoodKey
  label: string
}

// Same wording as the Sort dropdown.
const SORT_LABELS: Record<SortKey, string> = {
  'yield-desc': 'Highest Yield',
  'price-asc': 'Price Low to High',
  'price-desc': 'Price High to Low',
  'income-desc': 'Net Income',
  'size-desc': 'Size',
}

const num = (n: number) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(n)
const local = (m: Money) => formatMoney(m.amount, m.currency)
const isConverted = (m?: Money) => m !== undefined && m.currency !== 'USD'

// "Up to AED 500m (USD 136.15m)": the typed currency first, then the USD figure the filter uses.
// Bounds are inclusive, so "under" is shown as "Up to", like the rail chips.
function priceLabel(p: QueryParts): string | undefined {
  const { min, max } = p.priceMoney ?? {}
  if (!isConverted(min) && !isConverted(max)) return undefined
  if (min && max && p.minPrice !== undefined && p.maxPrice !== undefined) {
    return `Price: ${local(min)} to ${local(max)} (USD ${num(p.minPrice)}m to ${num(p.maxPrice)}m)`
  }
  if (min && p.minPrice !== undefined) return `Price: ${local(min)} and above (USD ${num(p.minPrice)}m)`
  if (max && p.maxPrice !== undefined) return `Price: Up to ${local(max)} (USD ${num(p.maxPrice)}m)`
  return undefined
}

export function buildUnderstoodChips(p: QueryParts): UnderstoodChip[] {
  const chips: UnderstoodChip[] = []
  const region = regionName(p.regionSlug)
  if (region) chips.push({ key: 'region', label: `Region: ${regionLabel(region)}` })
  if (p.country) chips.push({ key: 'country', label: `Country: ${p.country}` })
  if (p.city) chips.push({ key: 'city', label: `City: ${p.city}` })
  const tab = ASSET_CLASS_TABS.find((t) => t.value === p.assetClass)
  if (tab && tab.value !== 'all') chips.push({ key: 'assetClass', label: `Asset Class: ${tab.label}` })

  for (const chip of buildFilterChips({ ...p, sort: p.sort ?? DEFAULT_FILTERS.sort })) {
    if (chip.key === 'price') chips.push({ key: 'price', label: priceLabel(p) ?? chip.label })
    else if (chip.key === 'income' && p.incomeMoney && isConverted(p.incomeMoney) && p.minNetIncome !== undefined) {
      chips.push({ key: 'income', label: `Net Income: ${local(p.incomeMoney)} and above (USD ${num(p.minNetIncome)}m)` })
    } else chips.push(chip)
  }

  if (p.incomeProducing) chips.push({ key: 'incomeProducing', label: 'Income-Producing' })
  if (p.sort) chips.push({ key: 'sort', label: `Sort: ${SORT_LABELS[p.sort]}` })
  if (p.limit !== undefined) chips.push({ key: 'limit', label: `Top ${p.limit}` })
  return chips
}

/**
 * New filters without the filter behind one understood chip. The region lives in the path, not in
 * the filters, so removing the region chip is left to the page (it returns the filters unchanged).
 */
export function removeUnderstoodChip(f: PropertyFilters, key: UnderstoodKey): PropertyFilters {
  const next = { ...f }
  switch (key) {
    case 'region':
      return next
    case 'country':
    case 'city':
    case 'assetClass':
    case 'incomeProducing':
    case 'limit':
      delete next[key]
      return next
    case 'sort':
      next.sort = DEFAULT_FILTERS.sort
      return next
    default:
      return removeChip(f, key)
  }
}
