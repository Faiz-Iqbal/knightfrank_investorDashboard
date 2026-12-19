import { describe, expect, it } from 'vitest'
import { buildFilterChips, buildPageChips, clearRailFilters, isNumericChip, removeChip, withRailValues } from './filterChips'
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
  it('clear all also drops the city, income-producing and limit the assistant set', () => {
    const r = clearRailFilters({ ...all, city: 'Glasgow', incomeProducing: true, limit: 3 })
    expect(r).toStrictEqual({ sort: 'price-asc', country: 'England', assetClass: 'Offices' })
  })
  it('removes city, income-producing and limit', () => {
    const f: PropertyFilters = { ...base, city: 'Dubai', incomeProducing: true, limit: 5, minYield: 6 }
    expect(removeChip(f, 'city')).toEqual({ ...base, incomeProducing: true, limit: 5, minYield: 6 })
    expect(removeChip(f, 'incomeProducing')).toEqual({ ...base, city: 'Dubai', limit: 5, minYield: 6 })
    expect(removeChip(f, 'limit')).toEqual({ ...base, city: 'Dubai', incomeProducing: true, minYield: 6 })
  })
})

describe('withRailValues (Apply)', () => {
  const current: PropertyFilters = {
    sort: 'income-desc',
    country: 'Scotland',
    assetClass: 'Offices',
    city: 'Glasgow',
    incomeProducing: true,
    limit: 5,
    minYield: 6,
    tenure: ['Leasehold'],
  }
  it('keeps country, class, sort, city, income-producing and limit, and replaces the rail values', () => {
    expect(withRailValues(current, { maxPrice: 10, tenure: ['Freehold'] })).toStrictEqual({
      sort: 'income-desc',
      country: 'Scotland',
      assetClass: 'Offices',
      city: 'Glasgow',
      incomeProducing: true,
      limit: 5,
      maxPrice: 10,
      tenure: ['Freehold'],
    })
  })
  it('an empty rail clears only the rail filters', () => {
    const r = withRailValues(current, {})
    expect(r.minYield).toBeUndefined()
    expect(r.tenure).toBeUndefined()
    expect(r.city).toBe('Glasgow')
  })
  it('leaves out keys that were never set', () => {
    expect(withRailValues(base, { minYield: 6 })).toStrictEqual({ sort: 'yield-desc', minYield: 6 })
  })
})

describe('buildPageChips', () => {
  it('puts City first, then the rail chips, then Income-Producing Only and Top N', () => {
    const chips = buildPageChips({ ...base, city: 'Dubai', minYield: 6, incomeProducing: true, limit: 5 })
    expect(chips.map((c) => c.label)).toEqual(['City: Dubai', 'Yield: 6% and above', 'Income-Producing Only', 'Top 5'])
  })
  it('gives no chips when nothing is applied', () => {
    expect(buildPageChips({ ...base, country: 'England', assetClass: 'Retail' })).toEqual([])
  })
  it('only figure filters trigger the missing-figure note', () => {
    const numeric = buildPageChips({ ...base, city: 'Dubai', limit: 3, tenure: ['Freehold'], incomeProducing: true, minSize: 1 })
      .filter(isNumericChip)
      .map((c) => c.key)
    expect(numeric).toEqual(['size', 'incomeProducing'])
  })
})
