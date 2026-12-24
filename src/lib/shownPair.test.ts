import { describe, expect, it } from 'vitest'
import { pickShown, shownPair } from './shownPair'

const three = ['a', 'b', 'c']

describe('shownPair', () => {
  it('starts with the first two', () => {
    expect(shownPair(three, [])).toEqual(['a', 'b'])
    expect(shownPair(['a', 'b'], [])).toEqual(['a', 'b'])
  })

  it('keeps the chosen pair, as the same array, while both are in the list', () => {
    const pair = ['c', 'a']
    expect(shownPair(three, pair)).toBe(pair)
  })

  it('puts the third property in the column of one that was removed', () => {
    expect(shownPair(['b', 'c'], ['a', 'b'])).toEqual(['c', 'b'])
    expect(shownPair(['a', 'c'], ['a', 'b'])).toEqual(['a', 'c'])
  })

  it('changes nothing when the removed property was not on screen', () => {
    const pair = ['c', 'a']
    expect(shownPair(['a', 'c'], pair)).toBe(pair)
  })

  it('has fewer than two when the list has', () => {
    expect(shownPair(['b'], ['a', 'b'])).toEqual(['b'])
    expect(shownPair([], ['a', 'b'])).toEqual([])
    const none: string[] = []
    expect(shownPair([], none)).toBe(none)
  })

  it('fills the empty column when a second property is added, and ignores a third', () => {
    expect(shownPair(['a', 'b'], ['a'])).toEqual(['a', 'b'])
    const pair = ['a', 'b']
    expect(shownPair(three, pair)).toBe(pair)
  })

  it('follows a list that another tab replaced, reordered or shortened', () => {
    expect(shownPair(['x', 'y', 'z'], ['a', 'b'])).toEqual(['x', 'y'])
    expect(shownPair(['x', 'b', 'y'], ['a', 'b'])).toEqual(['x', 'b'])
    const pair = ['a', 'b']
    expect(shownPair(['c', 'b', 'a'], pair)).toBe(pair)
  })
})

describe('pickShown', () => {
  it('changes only the column that was picked', () => {
    expect(pickShown(['a', 'b'], 0, 'c')).toEqual(['c', 'b'])
    expect(pickShown(['a', 'b'], 1, 'c')).toEqual(['a', 'c'])
  })

  it('swaps the two when the other column already shows it', () => {
    expect(pickShown(['a', 'b'], 0, 'b')).toEqual(['b', 'a'])
    expect(pickShown(['a', 'b'], 1, 'a')).toEqual(['b', 'a'])
  })

  it('never shows one property twice', () => {
    for (const pair of [['a', 'b'], ['c', 'a']]) {
      for (const column of [0, 1]) {
        for (const id of three) {
          const next = pickShown(pair, column, id)
          expect(next[column]).toBe(id)
          expect(new Set(next).size).toBe(2)
        }
      }
    }
  })
})
