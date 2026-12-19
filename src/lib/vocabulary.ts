// The words the assistant knows. Countries, cities and property names come from the loaded data
// (so a new record teaches the parser a new city with no code change); asset class and region
// synonyms are fixed lists. Built from properties passed in, so nothing here imports the JSON.
import { getRegionBySlug, REGIONS } from '@/data/regions'
import type { AssetClass, Property, Region } from '@/types/property'

export interface Vocabulary {
  countries: { name: string; region: Region }[]
  cities: { name: string; country: string; region: Region }[]
  names: { id: string; name: string; region: Region }[]
}

export function buildVocabulary(properties: Property[]): Vocabulary {
  const countries = new Map<string, Region>()
  const cities = new Map<string, { country: string; region: Region }>()
  for (const p of properties) {
    countries.set(p.country, p.region)
    cities.set(p.city, { country: p.country, region: p.region })
  }
  return {
    countries: [...countries].map(([name, region]) => ({ name, region })),
    // A city with the same name as its country (Singapore) is treated as the country.
    cities: [...cities].filter(([name]) => !countries.has(name)).map(([name, c]) => ({ name, ...c })),
    names: properties.map((p) => ({ id: p.id, name: p.name, region: p.region })),
  }
}

const IND: AssetClass = 'Industrial, Logistics & Data Centres'

/** Lowercase phrases. The parser also accepts each with a plural "s". */
export const ASSET_CLASS_SYNONYMS: readonly { phrase: string; value: AssetClass }[] = [
  { phrase: 'logistics', value: IND },
  { phrase: 'logistic', value: IND },
  { phrase: 'warehouse', value: IND },
  { phrase: 'warehousing', value: IND },
  { phrase: 'industrial', value: IND },
  { phrase: 'distribution', value: IND },
  { phrase: 'distribution centre', value: IND },
  { phrase: 'distribution center', value: IND },
  { phrase: 'data centre', value: IND },
  { phrase: 'data center', value: IND },
  { phrase: 'retail', value: 'Retail' },
  { phrase: 'shop', value: 'Retail' },
  { phrase: 'shopping centre', value: 'Retail' },
  { phrase: 'shopping center', value: 'Retail' },
  { phrase: 'retail park', value: 'Retail' },
  { phrase: 'high street', value: 'Retail' },
  { phrase: 'office', value: 'Offices' },
  { phrase: 'hotel', value: 'Hotels' },
  { phrase: 'hospitality', value: 'Hotels' },
  { phrase: 'mixed use', value: 'Mixed Use' },
  { phrase: 'other', value: 'Other' },
]

/**
 * Lowercase phrases for each region. "US" is missing on purpose: in lowercase it is the word
 * "us", so the parser only accepts it in capitals, from the original text.
 */
export const REGION_SYNONYMS: readonly { phrase: string; region: Region }[] = [
  { phrase: 'uk', region: 'UK' },
  { phrase: 'u.k.', region: 'UK' },
  { phrase: 'united kingdom', region: 'UK' },
  { phrase: 'great britain', region: 'UK' },
  { phrase: 'britain', region: 'UK' },
  { phrase: 'british', region: 'UK' },
  { phrase: 'usa', region: 'USA' },
  { phrase: 'u.s.a.', region: 'USA' },
  { phrase: 'u.s.', region: 'USA' },
  { phrase: 'united states', region: 'USA' },
  { phrase: 'united states of america', region: 'USA' },
  { phrase: 'america', region: 'USA' },
  { phrase: 'american', region: 'USA' },
  { phrase: 'europe', region: 'Europe' },
  { phrase: 'european', region: 'Europe' },
  { phrase: 'continental europe', region: 'Europe' },
  { phrase: 'asia', region: 'Asia' },
  { phrase: 'asian', region: 'Asia' },
  { phrase: 'asia pacific', region: 'Asia' },
  { phrase: 'apac', region: 'Asia' },
  { phrase: 'australia', region: 'Australia' },
  { phrase: 'australian', region: 'Australia' },
  { phrase: 'africa', region: 'Africa' },
  { phrase: 'african', region: 'Africa' },
  { phrase: 'middle east', region: 'Middle East' },
  { phrase: 'middle eastern', region: 'Middle East' },
  { phrase: 'gulf', region: 'Middle East' },
  { phrase: 'gcc', region: 'Middle East' },
  { phrase: 'uae', region: 'Middle East' },
  { phrase: 'rest of the world', region: 'Rest of the World' },
  { phrase: 'rest of world', region: 'Rest of the World' },
  { phrase: 'latin america', region: 'Rest of the World' },
  { phrase: 'south america', region: 'Rest of the World' },
  { phrase: 'latam', region: 'Rest of the World' },
]

/**
 * Accents and curly apostrophes are normalised so "São Paulo" and "I’m" match their plain spellings.
 * The length stays the same for ordinary text, so positions line up with the original.
 */
export function normaliseText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘`]/g, "'")
}

/** Lowercase, no accents or punctuation, single spaces: the form names are compared in. */
export const simplifyName = (s: string) =>
  normaliseText(s)
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/**
 * Property names that match a typed name, case and punctuation ignored. An exact match wins;
 * otherwise every typed word must appear in the name, so "premier inn" finds both Premier Inns.
 */
export function findPropertiesByName(names: Vocabulary['names'], query: string): Vocabulary['names'] {
  const q = simplifyName(query)
  if (!q) return []
  const exact = names.filter((n) => simplifyName(n.name) === q)
  if (exact.length > 0) return exact
  const typed = q.split(' ')
  return names.filter((n) => {
    const words = simplifyName(n.name).split(' ')
    return typed.every((w) => words.includes(w))
  })
}

export function regionSlug(region: Region): string {
  return REGIONS.find((r) => r.name === region)?.slug ?? ''
}

export function regionName(slug: string | undefined): Region | undefined {
  return getRegionBySlug(slug)?.name
}
