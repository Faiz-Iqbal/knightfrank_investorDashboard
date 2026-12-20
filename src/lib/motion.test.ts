import { describe, expect, it } from 'vitest'
import { staggerIndex } from '@/lib/motion'

describe('staggerIndex', () => {
  it('gives each card on the first page its position', () => {
    expect(staggerIndex(0, 12)).toBe(0)
    expect(staggerIndex(5, 12)).toBe(5)
    expect(staggerIndex(11, 12)).toBe(11)
  })

  it('starts each Show More batch from 0', () => {
    expect(staggerIndex(12, 12)).toBe(0)
    expect(staggerIndex(23, 12)).toBe(11)
    expect(staggerIndex(24, 12)).toBe(0)
    expect(staggerIndex(35, 12)).toBe(11)
  })

  it('never delays a card more than 11 steps', () => {
    for (let i = 0; i < 100; i++) expect(staggerIndex(i, 12)).toBeLessThan(12)
  })
})
