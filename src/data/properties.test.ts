import { describe, expect, it } from 'vitest'
import fx from './fx-rates.json'
import raw from './properties.json'
import { REGIONS } from './regions'
import type { Property } from '@/types/property'

const properties = raw as unknown as Property[]
const IND = 'Industrial, Logistics & Data Centres'

describe('sample dataset', () => {
  it('has 36 properties with unique ids', () => {
    expect(properties).toHaveLength(36)
    expect(new Set(properties.map((p) => p.id)).size).toBe(36)
  })

  it('has the agreed number of properties per region', () => {
    const expected = { Asia: 4, Australia: 3, Europe: 8, UK: 6, USA: 5, Africa: 3, 'Middle East': 4, 'Rest of the World': 3 }
    for (const { name } of REGIONS) {
      expect(properties.filter((p) => p.region === name)).toHaveLength(expected[name])
    }
  })

  it('labels every property as sample data', () => {
    expect(properties.every((p) => p.isSampleData === true)).toBe(true)
  })

  it('covers every asset class', () => {
    const classes = new Set(properties.map((p) => p.assetClass))
    expect(classes.size).toBe(6)
  })

  it('keeps price consistent with income and yield (within rounding)', () => {
    for (const p of properties) {
      const impliedYield = (p.netIncome / p.askingPrice) * 100
      expect(Math.abs(impliedYield - p.yieldPct) / p.yieldPct, p.name).toBeLessThan(0.01)
    }
  })

  it('keeps the USD price consistent with the fixed exchange rates', () => {
    for (const p of properties) {
      const rate = (fx.usdPerUnit as Record<string, number>)[p.currency]
      expect(p.askingPriceUSD, p.name).toBe(Math.round(p.askingPrice * rate))
    }
  })

  it('gives every advisor a well-formed email with no whitespace', () => {
    for (const p of properties) {
      expect(p.advisor.email, p.name).not.toMatch(/\s/)
      expect(p.advisor.email, p.name).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    }
  })

  it('only gives lease years to leasehold properties', () => {
    for (const p of properties) {
      if (p.tenure === 'Leasehold') expect(p.leaseYearsRemaining, p.name).toBeGreaterThan(0)
      else expect(p.leaseYearsRemaining, p.name).toBeNull()
    }
  })
})

// These guarantee the four example assistant queries return something useful.
describe('example query coverage', () => {
  it('has at least 4 UK offices', () => {
    expect(properties.filter((p) => p.region === 'UK' && p.assetClass === 'Offices').length).toBeGreaterThanOrEqual(4)
  })

  it('has a UAE hotel below AED 500m and one above', () => {
    const uaeHotels = properties.filter((p) => p.country === 'United Arab Emirates' && p.assetClass === 'Hotels')
    expect(uaeHotels.every((p) => p.currency === 'AED')).toBe(true)
    expect(uaeHotels.some((p) => p.askingPrice < 500_000_000)).toBe(true)
    expect(uaeHotels.some((p) => p.askingPrice > 500_000_000)).toBe(true)
  })

  describe('European logistics priced EUR 50m to 150m with yield above 6%', () => {
    const matches = properties.filter(
      (p) =>
        p.region === 'Europe' &&
        p.assetClass === IND &&
        p.currency === 'EUR' &&
        p.askingPrice >= 50_000_000 &&
        p.askingPrice <= 150_000_000 &&
        p.yieldPct > 6,
    )

    it('includes at least 2 freehold assets', () => {
      expect(matches.filter((p) => p.tenure === 'Freehold').length).toBeGreaterThanOrEqual(2)
    })

    it('includes at least 1 leasehold asset', () => {
      expect(matches.filter((p) => p.tenure === 'Leasehold').length).toBeGreaterThanOrEqual(1)
    })
  })
})
