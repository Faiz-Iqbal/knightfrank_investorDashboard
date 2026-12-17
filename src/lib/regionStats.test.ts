import { describe, expect, it } from 'vitest'
import raw from '@/data/properties.json'
import { computeRegionStats } from './regionStats'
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
    expect(empty).toMatchObject({ count: 0, minYield: null, maxYield: null })
  })
})
