import { describe, expect, it } from 'vitest'
import { formatYield } from './format'

describe('formatYield', () => {
  it('shows one decimal place with a percent sign', () => {
    expect(formatYield(6.6)).toBe('6.6%')
    expect(formatYield(5)).toBe('5.0%')
    expect(formatYield(9.45)).toMatch(/^9\.[45]%$/)
  })
})
