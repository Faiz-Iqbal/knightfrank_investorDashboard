import { describe, expect, it } from 'vitest'
import fx from './fx-rates.json'
import raw from './properties.json'
import { REGIONS } from './regions'
import type { Property } from '@/types/property'

const properties = raw as unknown as Property[]
const fictional = properties.filter((p) => p.region !== 'UK')
const uk = properties.filter((p) => p.region === 'UK')
const IND = 'Industrial, Logistics & Data Centres'
const ASSET_CLASSES = [IND, 'Retail', 'Offices', 'Hotels', 'Mixed Use', 'Other']

// Lists the real filenames, so a wrong upper or lower case letter fails here and not only on Netlify.
const photos = Object.keys(import.meta.glob('/public/images/properties/*.jpg')).map((path) =>
  path.replace('/public', ''),
)

describe('whole dataset', () => {
  it('has 95 properties with unique ids', () => {
    expect(properties).toHaveLength(95)
    expect(new Set(properties.map((p) => p.id)).size).toBe(95)
  })

  it('has the agreed number of properties per region', () => {
    const expected = { Asia: 7, Australia: 6, Europe: 8, UK: 48, USA: 6, Africa: 6, 'Middle East': 8, 'Rest of the World': 6 }
    for (const { name } of REGIONS) {
      expect(properties.filter((p) => p.region === name)).toHaveLength(expected[name])
    }
  })

  // Every count is above zero, so no region has an empty asset-class tab.
  it('has the agreed number of each asset class in every region', () => {
    // In ASSET_CLASSES order: Industrial, Retail, Offices, Hotels, Mixed Use, Other.
    const expected = {
      Asia: [2, 1, 1, 1, 1, 1],
      Australia: [1, 1, 1, 1, 1, 1],
      Europe: [3, 1, 1, 1, 1, 1],
      UK: [4, 11, 12, 7, 3, 11],
      USA: [1, 1, 1, 1, 1, 1],
      Africa: [1, 1, 1, 1, 1, 1],
      'Middle East': [1, 1, 1, 2, 2, 1],
      'Rest of the World': [1, 1, 1, 1, 1, 1],
    }
    for (const { name } of REGIONS) {
      const counts = ASSET_CLASSES.map((c) => properties.filter((p) => p.region === name && p.assetClass === c).length)
      expect(counts, name).toEqual(expected[name])
    }
  })

  it('covers every asset class and uses no others', () => {
    expect(new Set(properties.map((p) => p.assetClass))).toEqual(new Set(ASSET_CLASSES))
  })

  it('keeps the USD price and income consistent with the fixed exchange rates', () => {
    for (const p of properties) {
      const rate = (fx.usdPerUnit as Record<string, number>)[p.currency]
      const expectedPrice = p.askingPrice === null ? null : Math.round(p.askingPrice * rate)
      const expectedIncome = p.netIncome === null ? null : Math.round(p.netIncome * rate)
      expect(p.askingPriceUSD, p.name).toBe(expectedPrice)
      expect(p.netIncomeUSD, p.name).toBe(expectedIncome)
    }
  })

  it('states USD income exactly when local income is stated, and never as zero', () => {
    for (const p of properties) {
      expect(p.netIncomeUSD === null, p.name).toBe(p.netIncome === null)
      if (p.netIncomeUSD !== null) expect(p.netIncomeUSD, p.name).toBeGreaterThan(0)
    }
  })

  it('gives every advisor a well-formed, fictional email with no whitespace', () => {
    for (const p of properties) {
      expect(p.advisor.email, p.name).not.toMatch(/\s/)
      expect(p.advisor.email, p.name).toMatch(/^[^\s@]+@example\.com$/)
    }
  })

  it('ships no internal source notes', () => {
    for (const p of properties) expect(p.sourceNotes, p.name).toEqual([])
  })

  it('never gives lease years to freehold properties', () => {
    for (const p of properties) {
      if (p.tenure === 'Freehold') expect(p.leaseYearsRemaining, p.name).toBeNull()
    }
  })
})

describe('fictional records (every region except the UK)', () => {
  it('are labelled as sample data with no source', () => {
    for (const p of fictional) {
      expect(p.isSampleData, p.name).toBe(true)
      expect(p.source, p.name).toBeNull()
    }
  })

  it('keep price consistent with income and yield (within rounding)', () => {
    for (const p of fictional) {
      if (p.netIncome === null || p.askingPrice === null || p.yieldPct === null) {
        throw new Error(`${p.name} is missing a figure`)
      }
      const impliedYield = (p.netIncome / p.askingPrice) * 100
      expect(Math.abs(impliedYield - p.yieldPct) / p.yieldPct, p.name).toBeLessThan(0.01)
    }
  })

  it('state the lease years on every leasehold', () => {
    for (const p of fictional) {
      if (p.tenure === 'Leasehold') expect(p.leaseYearsRemaining, p.name).toBeGreaterThan(0)
    }
  })

  // Records may share a photo, so only presence and existence are checked, not uniqueness.
  it('each have one photo that exists in public/images/properties', () => {
    for (const p of fictional) {
      expect(p.images, p.name).toHaveLength(1)
      const [image] = p.images
      expect(image.src, p.name).toMatch(/^\/images\/properties\/[a-z0-9-]+\.jpg$/)
      expect(photos, p.name).toContain(image.src)
      expect(image.alt, p.name).toBeTruthy()
    }
  })

  it('use a photo that fits the asset class', () => {
    // Records with no fitting stock photo, each pinned to the file agreed for it.
    const exceptions: Record<string, string> = {
      'Dubai Creek Residential': 'dubai-creek-residential.jpg',
      'Gulf Bay Medical Centre': 'stock-office-building-01.jpg',
      'Sierra Verde Self Storage': 'stock-industrial-01.jpg',
    }
    const prefixes: Record<string, string[]> = {
      [IND]: ['logistics', 'distribution', 'industrial', 'data-centre', 'server'],
      Offices: ['office', 'commercial'],
      Hotels: ['hotel'],
      Retail: ['retail'],
      'Mixed Use': ['mixed-use'],
      Other: ['residential'],
    }
    for (const p of fictional) {
      if (p.name in exceptions) {
        expect(p.images[0].src, p.name).toBe(`/images/properties/${exceptions[p.name]}`)
        continue
      }
      const file = p.images[0].src.replace('/images/properties/stock-', '')
      expect(
        prefixes[p.assetClass].some((prefix) => file.startsWith(prefix)),
        `${p.name}: ${file}`,
      ).toBe(true)
    }
  })

  it('give data centres a data centre photo', () => {
    for (const p of fictional.filter((r) => r.subType === 'Data Centre')) {
      expect(p.images[0].src, p.name).toMatch(/stock-(data-centre|server)-/)
    }
  })
})

describe('real UK records', () => {
  it('are labelled as real, with the brochure page they came from', () => {
    for (const p of uk) {
      expect(p.isSampleData, p.name).toBe(false)
      expect(p.source?.document, p.name).toContain('October 2024')
      expect(p.source?.page, p.name).toBeGreaterThan(0)
      expect(p.source?.section, p.name).toBeTruthy()
    }
  })

  it('have the required fields', () => {
    for (const p of uk) {
      for (const key of ['id', 'name', 'city', 'area', 'subType', 'summary'] as const) {
        expect(p[key], `${p.id} ${key}`).toBeTruthy()
      }
      expect(p.currency, p.name).toBe('GBP')
      expect(p.highlights.length, p.name).toBeGreaterThan(0)
      expect(Number.isFinite(p.coordinates.lat) && Number.isFinite(p.coordinates.lng), p.name).toBe(true)
    }
  })

  it('use valid asset class, tenure and country values', () => {
    for (const p of uk) {
      expect(ASSET_CLASSES, p.name).toContain(p.assetClass)
      expect(['Freehold', 'Leasehold'], p.name).toContain(p.tenure)
      expect(['England', 'Scotland'], p.name).toContain(p.country)
    }
  })

  it('have a price type that matches whether a price exists', () => {
    for (const p of uk) {
      expect(['asking', 'guide', 'on-application'], p.name).toContain(p.priceType)
      expect(p.askingPrice === null, p.name).toBe(p.priceType === 'on-application')
    }
  })

  it('use null, never zero, for figures that are not stated', () => {
    for (const p of uk) {
      for (const value of [p.sizeSqm, p.netIncome, p.yieldPct, p.askingPrice, p.waultYears, p.leaseYearsRemaining]) {
        if (value !== null) expect(value, p.name).toBeGreaterThan(0)
      }
    }
  })

  it('each have a photo that exists in public/images/properties', () => {
    for (const p of uk) {
      expect(p.images.length, p.name).toBeGreaterThan(0)
      for (const image of p.images) {
        expect(photos, p.name).toContain(image.src)
        expect(image.alt, p.name).toBeTruthy()
      }
    }
  })
})

// These guarantee the four example assistant queries return something useful.
describe('example query coverage', () => {
  it('has at least 4 UK offices with a stated yield, so the top three can be ranked', () => {
    const ranked = uk.filter((p) => p.assetClass === 'Offices' && p.yieldPct !== null)
    expect(ranked.length).toBeGreaterThanOrEqual(4)
  })

  it('has European logistics assets yielding above 6.5%', () => {
    const matches = properties.filter(
      (p) => p.region === 'Europe' && p.assetClass === IND && p.yieldPct !== null && p.yieldPct > 6.5,
    )
    expect(matches.length).toBeGreaterThanOrEqual(1)
  })

  it('has a UAE hotel below AED 500m and one above', () => {
    const uaeHotels = properties.filter((p) => p.country === 'United Arab Emirates' && p.assetClass === 'Hotels')
    expect(uaeHotels.every((p) => p.currency === 'AED')).toBe(true)
    expect(uaeHotels.some((p) => p.askingPrice !== null && p.askingPrice < 500_000_000)).toBe(true)
    expect(uaeHotels.some((p) => p.askingPrice !== null && p.askingPrice > 500_000_000)).toBe(true)
  })

  describe('European logistics priced EUR 50m to 150m with yield above 6%', () => {
    const matches = properties.filter(
      (p) =>
        p.region === 'Europe' &&
        p.assetClass === IND &&
        p.currency === 'EUR' &&
        p.askingPrice !== null &&
        p.yieldPct !== null &&
        p.askingPrice >= 50_000_000 &&
        p.askingPrice <= 150_000_000 &&
        p.yieldPct > 6,
    )

    it('includes at least 2 freehold assets', () => {
      expect(matches.filter((p) => p.tenure === 'Freehold').length).toBeGreaterThanOrEqual(2)
    })

    it('includes at least 1 leasehold asset', () => {
      expect(matches.filter((p) => p.tenure === 'Leasehold').length).toBeGreaterThanOrEqual(1)
    })
  })
})
