import { describe, expect, it } from 'vitest'
import raw from '@/data/properties.json'
import type { Property } from '@/types/property'
import { buildVocabulary, regionName, regionSlug } from './vocabulary'

const all = raw as unknown as Property[]
const vocab = buildVocabulary(all)

describe('buildVocabulary', () => {
  it('lists each country once with its region', () => {
    expect(vocab.countries).toContainEqual({ name: 'Scotland', region: 'UK' })
    expect(vocab.countries).toContainEqual({ name: 'United Arab Emirates', region: 'Middle East' })
    expect(vocab.countries.filter((c) => c.name === 'England')).toHaveLength(1)
  })

  it('lists cities with their country, leaving out a city named like its country', () => {
    expect(vocab.cities).toContainEqual({ name: 'Glasgow', country: 'Scotland', region: 'UK' })
    expect(vocab.cities.some((c) => c.name === 'Singapore')).toBe(false)
  })

  it('lists every property name with its id', () => {
    expect(vocab.names).toHaveLength(all.length)
    expect(vocab.names).toContainEqual({ id: all[0].id, name: all[0].name, region: all[0].region })
  })
})

describe('region names and slugs', () => {
  it('converts both ways', () => {
    expect(regionSlug('Middle East')).toBe('middle-east')
    expect(regionName('rest-of-the-world')).toBe('Rest of the World')
    expect(regionName('atlantis')).toBeUndefined()
  })
})
