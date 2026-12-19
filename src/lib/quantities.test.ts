import { describe, expect, it } from 'vitest'
import { parseCount, readQuantities } from './quantities'

describe('parseCount', () => {
  it('reads digits and the words one to ten', () => {
    expect(parseCount('three')).toBe(3)
    expect(parseCount('ten')).toBe(10)
    expect(parseCount('5')).toBe(5)
    expect(parseCount('0')).toBeUndefined()
    expect(parseCount('eleven')).toBeUndefined()
  })
})

describe('readQuantities', () => {
  it('reads a price range with the typed money kept for the chip', () => {
    const q = readQuantities('between €50m and €150m')
    expect(q.minPrice).toBe(54)
    expect(q.maxPrice).toBe(162)
    expect(q.priceMoney).toEqual({ min: { amount: 50_000_000, currency: 'EUR' }, max: { amount: 150_000_000, currency: 'EUR' } })
    expect(q.unplaced).toEqual([])
  })

  it('puts the lower figure first even when typed the other way round', () => {
    expect(readQuantities('yield 8% to 6%')).toMatchObject({ minYield: 6, maxYield: 8 })
  })

  it('reads several numbers in one sentence', () => {
    expect(readQuantities('under £20m, above 5%, over 1,000 sqm')).toMatchObject({ maxPrice: 25.4, minYield: 5, minSize: 1000 })
  })

  it('returns a span for every number, placed or not, and reports the ones it cannot place', () => {
    const q = readQuantities('built in 1990')
    expect(q.unplaced).toEqual(['1990'])
    expect(q.spans).toEqual([[9, 13]])
  })
})
