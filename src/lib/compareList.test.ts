import { describe, expect, it } from 'vitest'
import { addToCompare, COMPARE_LIMIT, isCompareFull, sanitiseCompareIds, toggleCompare } from './compareList'

const full = ['a', 'b', 'c']

describe('isCompareFull', () => {
  it('is full at the limit and not before', () => {
    expect(full).toHaveLength(COMPARE_LIMIT)
    expect(isCompareFull([])).toBe(false)
    expect(isCompareFull(['a', 'b'])).toBe(false)
    expect(isCompareFull(full)).toBe(true)
  })
})

describe('addToCompare', () => {
  it('puts the new id last', () => {
    expect(addToCompare(['a', 'b'], 'c')).toEqual(['a', 'b', 'c'])
  })

  it('returns the same list for an id that is already there', () => {
    const ids = ['a', 'b']
    expect(addToCompare(ids, 'a')).toBe(ids)
  })

  it('refuses a fourth id and leaves the first three as they were', () => {
    expect(addToCompare(full, 'd')).toBe(full)
    expect(full).toEqual(['a', 'b', 'c'])
  })
})

describe('toggleCompare', () => {
  it('adds an id that is not there, at the end', () => {
    expect(toggleCompare(['a'], 'b')).toEqual(['a', 'b'])
  })

  it('still removes when the list is full, and a new one can then be added', () => {
    const two = toggleCompare(full, 'b')
    expect(two).toEqual(['a', 'c'])
    expect(toggleCompare(two, 'd')).toEqual(['a', 'c', 'd'])
  })

  it('does not add to a full list', () => {
    expect(toggleCompare(full, 'd')).toBe(full)
  })
})

describe('sanitiseCompareIds', () => {
  it('keeps a clean list as it is', () => {
    expect(sanitiseCompareIds(['uk-001', 'eu-002'])).toEqual(['uk-001', 'eu-002'])
  })

  it('returns an empty list for anything that is not a list', () => {
    for (const value of [undefined, null, 'uk-001', 42, { ids: ['uk-001'] }]) {
      expect(sanitiseCompareIds(value)).toEqual([])
    }
  })

  it('keeps the first three of five', () => {
    expect(sanitiseCompareIds(['a', 'b', 'c', 'd', 'e'])).toEqual(['a', 'b', 'c'])
  })

  it('cleans before it counts, so repeats and non-strings do not use up a place', () => {
    expect(sanitiseCompareIds(['a', 'a', 7, '', null, 'b', 'c', 'd'])).toEqual(['a', 'b', 'c'])
  })
})
