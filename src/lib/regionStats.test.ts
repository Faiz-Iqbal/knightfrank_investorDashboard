import { describe, expect, it } from 'vitest'
import raw from '@/data/properties.json'
import { computeRegionStats, summarise } from './regionStats'
import type { Property } from '@/types/property'

const properties = raw as unknown as Property[]

describe('computeRegionStats', () => {
  it('returns the 8 regions in tile order', () => {
    expect(computeRegionStats(properties).map((s) => s.slug)).toEqual([
      'asia', 'australia', 'europe', 'uk', 'usa', 'africa', 'middle-east', 'rest-of-the-world',
    ])
  })

  it('computes count and yield range from the data', () => {
    const europe = computeRegionStats(properties).find((s) => s.slug === 'europe')
    expect(europe).toMatchObject({ count: 8, minYield: 4.9, maxYield: 8.1 })
  })

  it('returns null yields for a region with no properties', () => {
    const empty = computeRegionStats([]).find((s) => s.slug === 'asia')
    expect(empty).toMatchObject({ count: 0, minYield: null, maxYield: null, averageYield: null, totalAskingUSD: null })
  })

  it('counts UK properties without a yield but leaves them out of the range', () => {
    const uk = computeRegionStats(properties).find((s) => s.slug === 'uk')
    expect(uk).toMatchObject({ count: 48, minYield: 3.29, maxYield: 14 })
  })
})

describe('summarise', () => {
  const withFigures = (yieldPct: number | null, askingPriceUSD: number | null): Property => ({
    ...properties[0],
    yieldPct,
    askingPriceUSD,
  })

  it('skips missing yields and prices instead of treating them as zero', () => {
    const result = summarise([withFigures(6, 100), withFigures(null, 50), withFigures(8, null)])
    expect(result).toEqual({ count: 3, minYield: 6, maxYield: 8, averageYield: 7, totalAskingUSD: 150 })
  })

  it('returns null figures when nothing is stated', () => {
    const result = summarise([withFigures(null, null)])
    expect(result).toEqual({ count: 1, minYield: null, maxYield: null, averageYield: null, totalAskingUSD: null })
  })
})
