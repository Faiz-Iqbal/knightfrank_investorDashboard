import { describe, expect, it } from 'vitest'
import { formatDate, formatMoney, formatPricePerSqm, formatSize, formatUSD, formatYield } from './format'

describe('formatYield', () => {
  it('shows one decimal place with a percent sign', () => {
    expect(formatYield(6.6)).toBe('6.6%')
    expect(formatYield(5)).toBe('5.0%')
    expect(formatYield(9.45)).toMatch(/^9\.[45]%$/)
  })
})

describe('formatMoney', () => {
  it('compacts to k, m and bn with up to two decimals, trimming zeros', () => {
    expect(formatMoney(114_000_000, 'EUR')).toBe('€114m')
    expect(formatMoney(6_150_000, 'EUR')).toBe('€6.15m')
    expect(formatMoney(8_200_000, 'EUR')).toBe('€8.2m')
    expect(formatMoney(2_825_000, 'GBP')).toBe('£2.83m')
    expect(formatMoney(421_000, 'GBP')).toBe('£421k')
    expect(formatMoney(1_200_000_000, 'USD')).toBe('$1.2bn')
  })

  it('shows the code and a space when the currency has no one-character symbol', () => {
    expect(formatMoney(500_000_000, 'AED')).toBe('AED 500m')
    expect(formatMoney(75_000_000, 'SAR')).toBe('SAR 75m')
    expect(formatMoney(2_500_000, 'KES')).toBe('KES 2.5m')
    expect(formatMoney(10_000_000, 'AUD')).toBe('AUD 10m')
  })

  it('handles small values and rounding up into the next unit', () => {
    expect(formatMoney(950, 'GBP')).toBe('£950')
    expect(formatMoney(999_999, 'GBP')).toBe('£1m')
    expect(formatMoney(999_500, 'GBP')).toBe('£1m')
    expect(formatMoney(999_400, 'GBP')).toBe('£999k')
  })

  it('shows whole thousands for the k unit', () => {
    expect(formatMoney(632_664, 'GBP')).toBe('£633k')
    expect(formatMoney(477_930, 'GBP')).toBe('£478k')
    expect(formatMoney(421_000, 'GBP')).toBe('£421k')
  })
})

describe('formatUSD', () => {
  it('writes the code, not a symbol, with the same compacting as local money', () => {
    expect(formatUSD(1_200_000_000)).toBe('USD 1.2bn')
    expect(formatUSD(13_600_000)).toBe('USD 13.6m')
    expect(formatUSD(2_825_000)).toBe('USD 2.83m')
    expect(formatUSD(632_664)).toBe('USD 633k')
    expect(formatUSD(950)).toBe('USD 950')
  })

  it('rounds up into the next unit', () => {
    expect(formatUSD(999_500)).toBe('USD 1m')
  })
})

describe('formatDate', () => {
  it('writes the month in words', () => {
    expect(formatDate(new Date(2026, 11, 4))).toBe('4 December 2026')
  })
})

describe('formatPricePerSqm', () => {
  it('is a whole number of dollars, never compacted', () => {
    expect(formatPricePerSqm(1735.448)).toBe('USD 1,735')
    expect(formatPricePerSqm(41_020.6)).toBe('USD 41,021')
  })
})

describe('formatSize', () => {
  it('uses a lowercase unit, a space and a thousands separator', () => {
    expect(formatSize(58_000)).toBe('58,000 sqm')
    expect(formatSize(850)).toBe('850 sqm')
  })
})
