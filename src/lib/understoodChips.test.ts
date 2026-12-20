import { describe, expect, it } from 'vitest'
import type { PropertyFilters } from './filters'
import { buildUnderstoodChips, removeUnderstoodChip } from './understoodChips'

const full: PropertyFilters = {
  sort: 'price-asc',
  country: 'Scotland',
  city: 'Glasgow',
  assetClass: 'Offices',
  minYield: 6,
  tenure: ['Freehold'],
  incomeProducing: true,
  limit: 3,
}

describe('buildUnderstoodChips', () => {
  it('labels every kind of understood part in Title Case', () => {
    const chips = buildUnderstoodChips({ ...full, regionSlug: 'uk', minSize: 1000 })
    expect(chips.map((c) => c.label)).toEqual([
      'Region: United Kingdom',
      'Country: Scotland',
      'City: Glasgow',
      'Asset Class: Offices',
      'Yield: 6% and above',
      'Freehold',
      'Size: 1,000 sqm and above',
      'Income-Producing',
      'Sort: Price Low to High',
      'Top 3',
    ])
  })

  it('shows a USD price once, and a converted price both ways', () => {
    expect(buildUnderstoodChips({ minPrice: 10, priceMoney: { min: { amount: 10_000_000, currency: 'USD' } } })[0].label).toBe(
      'Price: USD 10m and above',
    )
    expect(buildUnderstoodChips({ minPrice: 12.7, priceMoney: { min: { amount: 10_000_000, currency: 'GBP' } } })[0].label).toBe(
      'Price: £10m and above (USD 12.7m)',
    )
  })

  it('gives no chips for an empty sentence', () => {
    expect(buildUnderstoodChips({})).toEqual([])
  })
})

describe('removeUnderstoodChip', () => {
  it('removes the filter behind each chip and nothing else', () => {
    expect(removeUnderstoodChip(full, 'city')).toEqual({ ...full, city: undefined })
    expect(removeUnderstoodChip(full, 'limit').limit).toBeUndefined()
    expect(removeUnderstoodChip(full, 'incomeProducing').incomeProducing).toBeUndefined()
    expect(removeUnderstoodChip(full, 'assetClass').assetClass).toBeUndefined()
    expect(removeUnderstoodChip(full, 'sort').sort).toBe('yield-desc')
    expect(removeUnderstoodChip(full, 'yield').minYield).toBeUndefined()
    expect(removeUnderstoodChip(full, 'tenure-freehold').tenure).toBeUndefined()
  })

  it('leaves the filters alone for the region chip, because the region lives in the path', () => {
    expect(removeUnderstoodChip(full, 'region')).toEqual(full)
  })

  it('does not change the object it is given', () => {
    const before = { ...full }
    removeUnderstoodChip(full, 'country')
    expect(full).toEqual(before)
  })
})
