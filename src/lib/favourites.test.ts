import { describe, expect, it } from 'vitest'
import raw from '@/data/properties.json'
import { addId, removeId, sanitiseIds, savedProperties, toggleId } from './favourites'
import type { Property } from '@/types/property'

const properties = raw as unknown as Property[]
const uk = properties.find((p) => p.region === 'UK')!
const europe = properties.find((p) => p.region === 'Europe')!
const asia = properties.find((p) => p.region === 'Asia')!

describe('addId', () => {
  it('puts the new id first', () => {
    expect(addId(['a', 'b'], 'c')).toEqual(['c', 'a', 'b'])
  })

  it('leaves an id that is already saved where it is', () => {
    const ids = ['a', 'b']
    expect(addId(ids, 'b')).toBe(ids)
  })
})

describe('removeId', () => {
  it('takes the id out and keeps the order of the rest', () => {
    expect(removeId(['a', 'b', 'c'], 'b')).toEqual(['a', 'c'])
  })

  it('changes nothing for an id that is not saved', () => {
    expect(removeId(['a'], 'z')).toEqual(['a'])
  })
})

describe('toggleId', () => {
  it('saves an id that is not saved, at the front', () => {
    expect(toggleId(['a'], 'b')).toEqual(['b', 'a'])
  })

  it('removes an id that is saved', () => {
    expect(toggleId(['b', 'a'], 'b')).toEqual(['a'])
  })
})

describe('sanitiseIds', () => {
  it('keeps a clean list as it is', () => {
    expect(sanitiseIds(['uk-001', 'eu-002'])).toEqual(['uk-001', 'eu-002'])
  })

  it('returns an empty list for anything that is not a list', () => {
    for (const value of [undefined, null, 'uk-001', 42, { ids: ['uk-001'] }]) expect(sanitiseIds(value)).toEqual([])
  })

  it('drops numbers, empty strings and other non-strings', () => {
    expect(sanitiseIds(['uk-001', 7, '', null, { id: 'x' }, 'eu-002'])).toEqual(['uk-001', 'eu-002'])
  })

  it('drops repeats and keeps the first (newest) one', () => {
    expect(sanitiseIds(['b', 'a', 'b', 'a'])).toEqual(['b', 'a'])
  })
})

describe('savedProperties', () => {
  it('returns properties from several regions in saved order', () => {
    const ids = [asia.id, uk.id, europe.id]
    expect(savedProperties(ids, properties).map((p) => p.id)).toEqual(ids)
  })

  it('skips ids that are no longer in the data', () => {
    expect(savedProperties(['gone-999', uk.id, 'gone-998'], properties)).toEqual([uk])
  })

  it('returns nothing for an empty list or before the data has loaded', () => {
    expect(savedProperties([], properties)).toEqual([])
    expect(savedProperties([uk.id], [])).toEqual([])
  })
})
