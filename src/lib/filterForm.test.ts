import { describe, expect, it } from 'vitest'
import { draftFromFilters, EMPTY_DRAFT, parseFilterDraft } from './filterForm'

const draft = (patch: Partial<typeof EMPTY_DRAFT>) => ({ ...EMPTY_DRAFT, ...patch })

describe('parseFilterDraft', () => {
  it('accepts an empty form and returns no values', () => {
    expect(parseFilterDraft(EMPTY_DRAFT)).toEqual({ ok: true, values: {} })
  })

  it('parses valid numbers and tenure', () => {
    const r = parseFilterDraft(draft({ minPrice: '50', maxPrice: '150', minYield: '6', tenure: ['Freehold'] }))
    expect(r).toEqual({ ok: true, values: { minPrice: 50, maxPrice: 150, minYield: 6, tenure: ['Freehold'] } })
  })

  it('accepts decimals, zero, spaces and thousands commas', () => {
    const r = parseFilterDraft(draft({ minYield: ' 6.5 ', maxYield: '8.', minSize: '5,000', minNetIncome: '0' }))
    expect(r).toEqual({ ok: true, values: { minYield: 6.5, maxYield: 8, minSize: 5000, minNetIncome: 0 } })
    expect(parseFilterDraft(draft({ maxYield: '.75' }))).toEqual({ ok: true, values: { maxYield: 0.75 } })
  })

  it('rejects negative numbers', () => {
    const r = parseFilterDraft(draft({ minYield: '-1' }))
    expect(r).toEqual({ ok: false, errors: { yield: 'Enter a number' } })
  })

  it('rejects text and reports each bad group', () => {
    const r = parseFilterDraft(draft({ minPrice: 'abc', maxSize: '12x' }))
    expect(r).toEqual({ ok: false, errors: { price: 'Enter a number', size: 'Enter a number' } })
  })

  it('rejects a minimum above its maximum', () => {
    const r = parseFilterDraft(draft({ minPrice: '10', maxPrice: '5' }))
    expect(r).toEqual({ ok: false, errors: { price: 'Minimum is above maximum' } })
  })

  it('allows equal minimum and maximum', () => {
    expect(parseFilterDraft(draft({ minSize: '5', maxSize: '5' })).ok).toBe(true)
  })
})

describe('draftFromFilters', () => {
  it('shows applied values as text and leaves the rest empty', () => {
    expect(draftFromFilters({ sort: 'yield-desc', minYield: 6, tenure: ['Leasehold'] })).toEqual(
      draft({ minYield: '6', tenure: ['Leasehold'] }),
    )
  })
})
