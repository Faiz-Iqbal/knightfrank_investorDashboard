import { describe, expect, it } from 'vitest'
import raw from '@/data/properties.json'
import type { Property } from '@/types/property'
import {
  ASSET_CLASS_TABS,
  DEFAULT_FILTERS,
  applyFilters,
  countByAssetClass,
  filtersFromSearchParams,
  filtersToSearchParams,
  getRegionProperties,
  listCountries,
  matchesFilters,
  sortProperties,
  type PropertyFilters,
  type SortKey,
} from './filters'

const all = raw as unknown as Property[]
const uk = getRegionProperties(all, 'uk')
const names = (list: Property[]) => list.map((p) => p.name)
const f = (extra: Partial<PropertyFilters>): PropertyFilters => ({ ...DEFAULT_FILTERS, ...extra })

// A small made-up record, so null and tie cases can be tested exactly.
const make = (name: string, over: Partial<Property> = {}): Property => ({
  ...all[0],
  name,
  country: 'Testland',
  assetClass: 'Offices',
  tenure: 'Freehold',
  askingPriceUSD: 10_000_000,
  netIncomeUSD: 1_000_000,
  yieldPct: 5,
  sizeSqm: 1000,
  ...over,
})

describe('region and country helpers', () => {
  it('gets the 48 UK records by slug', () => {
    expect(uk).toHaveLength(48)
    expect(uk.every((p) => p.region === 'UK')).toBe(true)
  })

  it('gives an empty list for an unknown or missing slug', () => {
    expect(getRegionProperties(all, 'atlantis')).toEqual([])
    expect(getRegionProperties(all, undefined)).toEqual([])
  })

  it('lists England and Scotland for the UK', () => {
    expect(listCountries(uk)).toEqual(['England', 'Scotland'])
  })
})

describe('each filter on its own', () => {
  it('filters by country', () => {
    expect(applyFilters(uk, f({ country: 'Scotland' }))).toHaveLength(5)
    expect(applyFilters(uk, f({ country: 'England' }))).toHaveLength(43)
  })

  it('filters by asset class, with all meaning no filter', () => {
    expect(applyFilters(uk, f({ assetClass: 'Offices' }))).toHaveLength(12)
    expect(applyFilters(uk, f({ assetClass: 'all' }))).toHaveLength(48)
  })

  it('filters by price in USD millions, inclusive', () => {
    const list = [make('A', { askingPriceUSD: 49_999_999 }), make('B', { askingPriceUSD: 50_000_000 }), make('C', { askingPriceUSD: 80_000_000 })]
    expect(names(applyFilters(list, f({ minPrice: 50 })))).toEqual(['B', 'C'])
    expect(names(applyFilters(list, f({ maxPrice: 50 })))).toEqual(['A', 'B'])
  })

  it('compares price in USD, not local currency', () => {
    // EUR 100m is USD 108m at the fixed rate, so it is above a USD 105m minimum.
    const eur = make('Euro', { currency: 'EUR', askingPrice: 100_000_000, askingPriceUSD: 108_000_000 })
    expect(matchesFilters(eur, f({ minPrice: 105 }))).toBe(true)
  })

  it('filters by yield, inclusive', () => {
    const list = [make('Low', { yieldPct: 4 }), make('Mid', { yieldPct: 6.5 }), make('High', { yieldPct: 9 })]
    expect(names(applyFilters(list, f({ minYield: 6.5 })))).toEqual(['High', 'Mid'])
    expect(names(applyFilters(list, f({ maxYield: 6.5 })))).toEqual(['Mid', 'Low'])
  })

  it('filters by minimum net income in USD millions', () => {
    const list = [make('Small', { netIncomeUSD: 900_000 }), make('Big', { netIncomeUSD: 2_000_000 })]
    expect(names(applyFilters(list, f({ minNetIncome: 1 })))).toEqual(['Big'])
  })

  it('filters by size in sqm', () => {
    const list = [make('S', { sizeSqm: 500 }), make('M', { sizeSqm: 5000 }), make('L', { sizeSqm: 50000 })]
    expect(names(applyFilters(list, f({ minSize: 1000, maxSize: 10000 })))).toEqual(['M'])
  })

  it('filters by tenure, with an empty list meaning any', () => {
    expect(applyFilters(uk, f({ tenure: ['Freehold'] }))).toHaveLength(42)
    expect(applyFilters(uk, f({ tenure: ['Leasehold'] }))).toHaveLength(6)
    expect(applyFilters(uk, f({ tenure: ['Freehold', 'Leasehold'] }))).toHaveLength(48)
    expect(applyFilters(uk, f({ tenure: [] }))).toHaveLength(48)
  })
})

describe('city, income-producing and limit', () => {
  it('filters by city, ignoring case', () => {
    const middleEast = getRegionProperties(all, 'middle-east')
    expect(names(applyFilters(middleEast, f({ city: 'dubai' })))).toEqual([
      'Dubai Creek Residential',
      'Palm Crescent Beach Hotel',
      'Downtown Grand Hotel',
    ])
    expect(applyFilters(middleEast, f({ city: 'Dubai' }))).toHaveLength(3)
  })

  it('keeps only records with a stated income above zero when income-producing', () => {
    const list = [make('Let', { netIncome: 500_000 }), make('Unknown', { netIncome: null }), make('Zero', { netIncome: 0 })]
    expect(names(applyFilters(list, f({ incomeProducing: true })))).toEqual(['Let'])
    // The 10 UK records with no stated income drop out.
    expect(applyFilters(uk, f({ incomeProducing: true }))).toHaveLength(38)
  })

  it('applies the limit after sorting', () => {
    const top = applyFilters(uk, f({ assetClass: 'Offices', limit: 3 }))
    expect(names(top)).toEqual(['Durr HQ', 'Jellicoe House', 'Vanbrugh House'])
    expect(applyFilters(uk, f({ limit: 100 }))).toHaveLength(48)
  })

  it('caps each tab count at the limit', () => {
    const counts = countByAssetClass(uk, f({ limit: 3 }))
    expect(counts.all).toBe(3)
    expect(counts.offices).toBe(3)
    const uncapped = countByAssetClass(uk, DEFAULT_FILTERS)
    for (const slug of Object.keys(counts) as (keyof typeof counts)[]) {
      expect(counts[slug], slug).toBe(Math.min(uncapped[slug], 3))
    }
  })
})

describe('combined filters', () => {
  it('finds freehold European logistics at USD 50m to 150m yielding at least 6%', () => {
    const europe = getRegionProperties(all, 'europe')
    const result = applyFilters(
      europe,
      f({ assetClass: 'Industrial, Logistics & Data Centres', minPrice: 50, maxPrice: 150, minYield: 6, tenure: ['Freehold'] }),
    )
    expect(names(result)).toEqual(['Vistula Data Centre', 'Rhine Gateway Logistics Park'])
  })

  it('applies every filter together', () => {
    const result = applyFilters(uk, f({ country: 'England', assetClass: 'Offices', minYield: 8 }))
    expect(result.length).toBeGreaterThan(0)
    for (const p of result) {
      expect(p.country).toBe('England')
      expect(p.assetClass).toBe('Offices')
      expect(p.yieldPct).toBeGreaterThanOrEqual(8)
    }
  })
})

describe('null means not stated', () => {
  const blank = make('Blank', { askingPriceUSD: null, netIncomeUSD: null, yieldPct: null, sizeSqm: null })

  it('keeps a record with nulls when no bound is set', () => {
    expect(matchesFilters(blank, DEFAULT_FILTERS)).toBe(true)
  })

  it('excludes a null whenever that field has a bound, even a bound of zero', () => {
    expect(matchesFilters(blank, f({ minPrice: 0 }))).toBe(false)
    expect(matchesFilters(blank, f({ maxPrice: 100 }))).toBe(false)
    expect(matchesFilters(blank, f({ minYield: 0 }))).toBe(false)
    expect(matchesFilters(blank, f({ maxYield: 20 }))).toBe(false)
    expect(matchesFilters(blank, f({ minNetIncome: 0 }))).toBe(false)
    expect(matchesFilters(blank, f({ minSize: 0 }))).toBe(false)
    expect(matchesFilters(blank, f({ maxSize: 1_000_000 }))).toBe(false)
  })

  it('hides the two UK offices with no stated yield under a minimum yield', () => {
    const offices = f({ assetClass: 'Offices' })
    expect(applyFilters(uk, { ...offices, minYield: 0 })).toHaveLength(10)
  })
})

describe('sorting', () => {
  it('defaults to highest yield first: the top UK office is Durr HQ at 14%', () => {
    const [top] = applyFilters(uk, f({ assetClass: 'Offices' }))
    expect(top.name).toBe('Durr HQ')
    expect(top.yieldPct).toBe(14)
  })

  const list = [
    make('Bravo', { yieldPct: 6, askingPriceUSD: 30_000_000, netIncomeUSD: 2_000_000, sizeSqm: 2000 }),
    make('Null', { yieldPct: null, askingPriceUSD: null, netIncomeUSD: null, sizeSqm: null }),
    make('Alpha', { yieldPct: 8, askingPriceUSD: 10_000_000, netIncomeUSD: 1_000_000, sizeSqm: 3000 }),
    make('Charlie', { yieldPct: 4, askingPriceUSD: 20_000_000, netIncomeUSD: 3_000_000, sizeSqm: 1000 }),
  ]
  const expected: Record<SortKey, string[]> = {
    'yield-desc': ['Alpha', 'Bravo', 'Charlie', 'Null'],
    'price-asc': ['Alpha', 'Charlie', 'Bravo', 'Null'],
    'price-desc': ['Bravo', 'Charlie', 'Alpha', 'Null'],
    'income-desc': ['Charlie', 'Bravo', 'Alpha', 'Null'],
    'size-desc': ['Alpha', 'Bravo', 'Charlie', 'Null'],
  }
  for (const [sort, order] of Object.entries(expected) as [SortKey, string[]][]) {
    it(`sorts by ${sort} with nulls last`, () => {
      expect(names(sortProperties(list, sort))).toEqual(order)
    })
  }

  it('puts nulls last in the real data for every sort', () => {
    for (const sort of Object.keys(expected) as SortKey[]) {
      const sorted = sortProperties(all, sort)
      const field = { 'yield-desc': 'yieldPct', 'price-asc': 'askingPriceUSD', 'price-desc': 'askingPriceUSD', 'income-desc': 'netIncomeUSD', 'size-desc': 'sizeSqm' }[sort] as keyof Property
      const firstNull = sorted.findIndex((p) => p[field] === null)
      if (firstNull >= 0) expect(sorted.slice(firstNull).every((p) => p[field] === null), sort).toBe(true)
    }
  })

  it('breaks ties by name, nulls included', () => {
    const ties = [make('Zulu', { yieldPct: 5 }), make('Echo', { yieldPct: null }), make('Mike', { yieldPct: 5 }), make('Delta', { yieldPct: null })]
    expect(names(sortProperties(ties, 'yield-desc'))).toEqual(['Mike', 'Zulu', 'Delta', 'Echo'])
  })

  it('does not change the array it is given', () => {
    const before = names(list)
    sortProperties(list, 'price-asc')
    expect(names(list)).toEqual(before)
  })
})

describe('asset class tab counts', () => {
  it('lists the seven tabs in order, with the comma kept in the industrial label', () => {
    expect(ASSET_CLASS_TABS.map((t) => t.slug)).toEqual([
      'all', 'industrial-logistics-data-centres', 'retail', 'offices', 'hotels', 'mixed-use', 'other',
    ])
    expect(ASSET_CLASS_TABS[1].label).toBe('Industrial, Logistics & Data Centres')
  })

  it('counts each class in the UK, with All equal to the sum', () => {
    const counts = countByAssetClass(uk, DEFAULT_FILTERS)
    expect(counts.all).toBe(48)
    expect(counts.offices).toBe(12)
    const { all: total, ...classes } = counts
    expect(Object.values(classes).reduce((a, b) => a + b, 0)).toBe(total)
  })

  it('ignores the selected class itself', () => {
    expect(countByAssetClass(uk, f({ assetClass: 'Offices' }))).toEqual(countByAssetClass(uk, DEFAULT_FILTERS))
  })

  it('respects every other filter', () => {
    const filters = f({ assetClass: 'Retail', tenure: ['Freehold'], minYield: 6 })
    const counts = countByAssetClass(uk, filters)
    expect(counts.offices).toBe(applyFilters(uk, { ...filters, assetClass: 'Offices' }).length)
    expect(counts.all).toBe(applyFilters(uk, { ...filters, assetClass: 'all' }).length)
  })
})

describe('URL query params', () => {
  it('round-trips a full filter object without loss', () => {
    const full: PropertyFilters = {
      country: 'Scotland',
      assetClass: 'Industrial, Logistics & Data Centres',
      minPrice: 12.5,
      maxPrice: 150,
      minYield: 6.5,
      maxYield: 10,
      minNetIncome: 1.2,
      minSize: 1000,
      maxSize: 50000,
      tenure: ['Freehold', 'Leasehold'],
      sort: 'price-asc',
      city: 'Glasgow',
      incomeProducing: true,
      limit: 5,
    }
    const params = filtersToSearchParams(full)
    expect(params.get('class')).toBe('industrial-logistics-data-centres')
    expect(params.get('tenure')).toBe('freehold,leasehold')
    expect(params.get('minIncome')).toBe('1.2')
    expect(params.get('city')).toBe('Glasgow')
    expect(params.get('incomeProducing')).toBe('1')
    expect(params.get('limit')).toBe('5')
    expect(filtersFromSearchParams(new URLSearchParams(params.toString()))).toEqual(full)
  })

  it('round-trips every sort and every class', () => {
    for (const sort of ['yield-desc', 'price-asc', 'price-desc', 'income-desc', 'size-desc'] as SortKey[]) {
      expect(filtersFromSearchParams(filtersToSearchParams(f({ sort }))).sort).toBe(sort)
    }
    for (const tab of ASSET_CLASS_TABS.slice(1)) {
      expect(filtersFromSearchParams(filtersToSearchParams(f({ assetClass: tab.value }))).assetClass).toBe(tab.value)
    }
  })

  it('leaves out defaults, so the default filters give an empty query', () => {
    expect(filtersToSearchParams(DEFAULT_FILTERS).toString()).toBe('')
    expect(filtersToSearchParams(f({ assetClass: 'all', tenure: [] })).toString()).toBe('')
    expect(filtersFromSearchParams(new URLSearchParams())).toEqual(DEFAULT_FILTERS)
  })

  it('ignores invalid and unknown values without throwing', () => {
    const params = new URLSearchParams(
      'country=%20%20&class=castles&minPrice=abc&maxPrice=-5&minYield=&maxYield=Infinity&minIncome=1e400' +
        '&minSize=%20&tenure=commonhold,,&sort=random&colour=red',
    )
    expect(filtersFromSearchParams(params)).toEqual(DEFAULT_FILTERS)
  })

  it('ignores a limit that is not a whole number of at least 1, and incomeProducing other than 1', () => {
    for (const bad of ['limit=0', 'limit=2.5', 'limit=-3', 'limit=abc', 'incomeProducing=true', 'incomeProducing=0', 'city=%20']) {
      expect(filtersFromSearchParams(new URLSearchParams(bad)), bad).toEqual(DEFAULT_FILTERS)
    }
  })

  it('reads URLs written before city, incomeProducing and limit existed exactly as before', () => {
    const params = new URLSearchParams('country=England&class=offices&minYield=7&sort=price-asc')
    expect(filtersFromSearchParams(params)).toEqual(f({ country: 'England', assetClass: 'Offices', minYield: 7, sort: 'price-asc' }))
  })

  it('keeps the valid parts of a partly invalid query', () => {
    const params = new URLSearchParams('class=offices&minYield=7&tenure=LEASEHOLD,commonhold,leasehold&sort=nope')
    expect(filtersFromSearchParams(params)).toEqual(f({ assetClass: 'Offices', minYield: 7, tenure: ['Leasehold'] }))
  })
})
