import { describe, expect, it } from 'vitest'
import raw from '@/data/properties.json'
import type { Property } from '@/types/property'
import { isCurrency, toUSD, toUSDMillions } from './currency'

const all = raw as unknown as Property[]

describe('currency', () => {
  it('converts to USD millions at the fixed rates', () => {
    expect(toUSDMillions(500_000_000, 'AED')).toBe(136.15)
    expect(toUSDMillions(50_000_000, 'EUR')).toBe(54)
    expect(toUSDMillions(150_000_000, 'EUR')).toBe(162)
    expect(toUSDMillions(20_000_000, 'USD')).toBe(20)
  })

  it('rounds exactly like the data generator, so typed and stored prices agree', () => {
    for (const p of all) {
      if (p.askingPrice !== null) expect(toUSD(p.askingPrice, p.currency), p.name).toBe(p.askingPriceUSD)
      if (p.netIncome !== null) expect(toUSD(p.netIncome, p.currency), p.name).toBe(p.netIncomeUSD)
    }
  })

  it('knows the currency codes in the rate table', () => {
    expect(isCurrency('GBP')).toBe(true)
    expect(isCurrency('XYZ')).toBe(false)
  })
})
