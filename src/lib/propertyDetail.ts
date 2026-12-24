// The text shown on the property detail page. Pure, so the rules are unit-tested: a null figure was
// never given in the brochure, so it shows "Not stated" and never zero.
import { REGIONS } from '@/data/regions'
import { NOT_STATED } from '@/lib/compareTable'
import { formatMoney, formatSize, formatUSD, formatYears, formatYield } from '@/lib/format'
import type { Property, Region } from '@/types/property'

export type MetricKey = 'yield' | 'income' | 'price' | 'size' | 'tenure' | 'lease' | 'occupancy' | 'wault'

export interface MetricCell {
  key: MetricKey
  label: string
  value: string
  /** Muted lines under the value, such as the income basis. */
  notes: string[]
}

// The headline is USD; the figure as marketed sits under it. USD records need no second line.
function localLine(p: Property, label: string, amount: number | null): string[] {
  return p.currency === 'USD' || amount === null ? [] : [`${label}: ${formatMoney(amount, p.currency)}`]
}

function priceCell(p: Property): MetricCell {
  const cell: MetricCell = { key: 'price', label: 'Asking Price', value: NOT_STATED, notes: [] }
  if (p.priceType === 'on-application') return { ...cell, value: 'On Application' }
  if (p.askingPriceUSD === null) return cell
  const guide = p.priceType === 'guide' ? ['Guide price'] : []
  return { ...cell, value: formatUSD(p.askingPriceUSD), notes: [...guide, ...localLine(p, 'Local price', p.askingPrice)] }
}

function incomeCell(p: Property): MetricCell {
  const cell: MetricCell = { key: 'income', label: 'Net Income', value: NOT_STATED, notes: [] }
  if (p.netIncomeUSD === null) return cell
  // The basis only explains a figure that exists.
  const basis = p.incomeBasis ? [p.incomeBasis] : []
  return { ...cell, value: formatUSD(p.netIncomeUSD), notes: [...basis, ...localLine(p, 'Local income', p.netIncome)] }
}

function sizeCell(p: Property): MetricCell {
  const cell: MetricCell = { key: 'size', label: 'Size', value: NOT_STATED, notes: [] }
  if (p.sizeSqm !== null) return { ...cell, value: formatSize(p.sizeSqm), notes: p.sizeNote ? [p.sizeNote] : [] }
  return p.sizeNote ? { ...cell, value: p.sizeNote } : cell
}

/** The five figures every record shows, stated or not. */
export function keyMetrics(p: Property): MetricCell[] {
  return [
    { key: 'yield', label: 'Yield', value: p.yieldPct === null ? NOT_STATED : formatYield(p.yieldPct), notes: [] },
    incomeCell(p),
    priceCell(p),
    sizeCell(p),
    { key: 'tenure', label: 'Tenure', value: p.tenure, notes: p.tenureNote ? [p.tenureNote] : [] },
  ]
}

/** Lease figures, only the ones that are stated: most records give one or two at most. */
export function leaseMetrics(p: Property): MetricCell[] {
  const cells: MetricCell[] = []
  if (p.leaseYearsRemaining !== null) {
    cells.push({ key: 'lease', label: 'Leasehold Term Remaining', value: formatYears(p.leaseYearsRemaining), notes: [] })
  }
  if (p.occupancyPct !== null) {
    const pct = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 }).format(p.occupancyPct)
    cells.push({ key: 'occupancy', label: 'Occupancy', value: `${pct}%`, notes: [] })
  }
  if (p.waultYears !== null) {
    cells.push({ key: 'wault', label: 'WAULT', value: formatYears(p.waultYears), notes: ['Average lease length remaining'] })
  }
  return cells
}

/** Tenants are one string in the data, separated by semicolons. An empty list means "not stated". */
export function tenantList(p: Property): string[] {
  if (p.tenants) {
    return p.tenants
      .split(';')
      .map((t) => t.trim())
      .filter(Boolean)
  }
  return p.vacant ? ['Vacant'] : []
}

export interface DataLabel {
  kind: 'Knight Frank brochure data' | 'Fictional sample data'
  /** "Document, page 3, Section" for real records, null for fictional ones. */
  source: string | null
}

// sourceNotes are internal remarks and are never read here.
export function dataLabel(p: Property): DataLabel {
  if (p.isSampleData) return { kind: 'Fictional sample data', source: null }
  const s = p.source
  return {
    kind: 'Knight Frank brochure data',
    source: s ? `${s.document}, page ${s.page}, ${s.section}` : null,
  }
}

/** "/property/uk-012?from=%2Fregion%2Fuk%3Fclass%3Doffices": the dashboard address travels in the URL. */
export function propertyHref(id: string, fromPath: string): string {
  return `/property/${encodeURIComponent(id)}?${new URLSearchParams({ from: fromPath }).toString()}`
}

function regionHref(region: Region): string {
  const slug = REGIONS.find((r) => r.name === region)?.slug
  return slug ? `/region/${slug}` : '/regions'
}

export const FAVOURITES_PATH = '/favourites'
export const COMPARE_PATH = '/compare'

export interface BackLink {
  href: string
  label: 'Back to Results' | 'Back to Favourites' | 'Back to Compare'
}

/**
 * Where the back link goes and what it says. `from` is in the URL, so anyone can edit it: only an
 * in-app dashboard path or exactly the Favourites or Compare page is trusted, which means a crafted
 * link can never send the investor to another site.
 */
export function backLink(from: string | null, region: Region): BackLink {
  if (from === FAVOURITES_PATH) return { href: FAVOURITES_PATH, label: 'Back to Favourites' }
  if (from === COMPARE_PATH) return { href: COMPARE_PATH, label: 'Back to Compare' }
  const safe = from !== null && from.startsWith('/region/') && !from.startsWith('//') && !from.includes('://')
  return { href: safe ? from : regionHref(region), label: 'Back to Results' }
}
