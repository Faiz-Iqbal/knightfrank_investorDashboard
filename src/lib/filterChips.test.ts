import { describe, expect, it } from 'vitest'
import { buildFilterChips, clearRailFilters, removeChip } from './filterChips'
import type { PropertyFilters } from './filters'

const base: PropertyFilters = { sort: 'yield-desc' }
const labels = (f: Partial<PropertyFilters>) => buildFilterChips({ ...base, ...f }).map((c) => c.label)

describe('buildFilterChips', () => {
  it('gives no chips when nothing is applied, and ignores country, class and sort', () => {
    expect(labels({ country: 'England', assetClass: 'Retail', sort: 'price-asc' })).toEqual([])
  })
  it('price: range, minimum only, maximum only', () => {
    expect(labels({ minPrice: 50, maxPrice: 150 })).toEqual(['Price: USD 50m to 150m'])
    expect(labels({ minPrice: 50 })).toEqual(['Price: USD 50m and above'])
    expect(labels({ maxPrice: 150 })).toEqual(['Price: Up to USD 150m'])
  })
  it('yield: range, minimum only, maximum only', () => {
    expect(labels({ minYield: 6, maxYield: 8 })).toEqual(['Yield: 6% to 8%'])
    expect(labels({ minYield: 6 })).toEqual(['Yield: 6% and above'])
    expect(labels({ maxYield: 8 })).toEqual(['Yield: Up to 8%'])
  })
  it('tenure: one chip per tenure', () => {
    expect(labels({ tenure: ['Freehold'] })).toEqual(['Freehold'])
    expect(labels({ tenure: ['Freehold', 'Leasehold'] })).toEqual(['Freehold', 'Leasehold'])
  })
  it('net income', () => {
    expect(labels({ minNetIncome: 1 })).toEqual(['Net Income: USD 1m and above'])
  })
  it('size: range, minimum only, maximum only, with thousands separators', () => {
    expect(labels({ minSize: 5000, maxSize: 20000 })).toEqual(['Size: 5,000 to 20,000 sqm'])
    expect(labels({ minSize: 5000 })).toEqual(['Size: 5,000 sqm and above'])
    expect(labels({ maxSize: 20000 })).toEqual(['Size: Up to 20,000 sqm'])
  })
  it('keeps decimals', () => {
    expect(labels({ minYield: 6.5 })).toEqual(['Yield: 6.5% and above'])
  })
})

describe('removeChip and clearRailFilters', () => {
  const all: PropertyFilters = {
    sort: 'price-asc',
    country: 'England',
    assetClass: 'Offices',
    minPrice: 1,
    maxPrice: 2,
    minYield: 6,
    minNetIncome: 1,
    minSize: 10,
    tenure: ['Freehold', 'Leasehold'],
  }
  it('removes both ends of a range chip', () => {
    const r = removeChip(all, 'price')
    expect(r.minPrice).toBeUndefined()
    expect(r.maxPrice).toBeUndefined()
    expect(r.minYield).toBe(6)
  })
  it('removes one tenure and keeps the other', () => {
    expect(removeChip(all, 'tenure-freehold').tenure).toEqual(['Leasehold'])
    expect(removeChip({ ...all, tenure: ['Freehold'] }, 'tenure-freehold').tenure).toBeUndefined()
  })
  it('clear all keeps country, class and sort only', () => {
    expect(clearRailFilters(all)).toEqual({ sort: 'price-asc', country: 'England', assetClass: 'Offices' })
  })
})
