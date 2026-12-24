import { describe, expect, it } from 'vitest'
import type { Property, Region } from '@/types/property'
import { NOT_STATED } from './compareTable'
import { backLink, dataLabel, keyMetrics, leaseMetrics, propertyHref, tenantList } from './propertyDetail'

const property = (over: Partial<Property> = {}): Property => ({
  id: 'uk-099',
  name: 'Durr HQ',
  region: 'UK',
  country: 'England',
  area: null,
  city: 'London',
  coordinates: { lat: 0, lng: 0 },
  assetClass: 'Offices',
  subType: 'Office',
  sizeSqm: 2765,
  sizeNote: null,
  netIncome: 421000,
  netIncomeUSD: 530000,
  incomeBasis: 'Passing rent',
  yieldPct: 14,
  askingPrice: 2825000,
  currency: 'GBP',
  askingPriceUSD: 3560000,
  priceType: 'asking',
  tenure: 'Freehold',
  tenureNote: null,
  leaseYearsRemaining: null,
  occupancyPct: null,
  waultYears: null,
  tenants: null,
  vacant: false,
  summary: '',
  highlights: [],
  images: [],
  advisor: { name: 'A', title: 'B', phone: '+44 20 7946 0101', email: 'a@example.com' },
  confidential: false,
  isSampleData: false,
  source: { document: 'Brochure', page: 3, section: 'London West End' },
  sourceNotes: [],
  ...over,
})

const byKey = (p: Property) => Object.fromEntries(keyMetrics(p).map((m) => [m.key, m]))

describe('keyMetrics', () => {
  it('leads with USD and shows the local figure under it', () => {
    const m = byKey(property())
    expect(m.yield).toMatchObject({ value: '14.0%', notes: [] })
    expect(m.income).toMatchObject({ value: 'USD 530k', notes: ['Passing rent', 'Local income: £421k'] })
    expect(m.price).toMatchObject({ label: 'Asking Price', value: 'USD 3.56m', notes: ['Local price: £2.83m'] })
    expect(m.size).toMatchObject({ value: '2,765 sqm', notes: [] })
    expect(m.tenure).toMatchObject({ value: 'Freehold', notes: [] })
  })

  it('shows "Not stated" for every null figure, never zero', () => {
    const m = byKey(property({ yieldPct: null, netIncome: null, netIncomeUSD: null, askingPrice: null, askingPriceUSD: null, sizeSqm: null }))
    for (const key of ['yield', 'income', 'price', 'size']) {
      expect(m[key].value).toBe(NOT_STATED)
      expect(m[key].notes).toEqual([])
    }
  })

  it('shows "On Application" with no local line when no price is given', () => {
    const m = byKey(property({ priceType: 'on-application', askingPrice: null, askingPriceUSD: null }))
    expect(m.price).toMatchObject({ value: 'On Application', notes: [] })
  })

  it('notes a guide price', () => {
    expect(byKey(property({ priceType: 'guide' })).price.notes).toEqual(['Guide price', 'Local price: £2.83m'])
  })

  it('names the code in the local line for a currency with no symbol of its own', () => {
    const m = byKey(property({ currency: 'AED', askingPrice: 445_000_000, askingPriceUSD: 121_173_500 }))
    expect(m.price).toMatchObject({ value: 'USD 121.17m', notes: ['Local price: AED 445m'] })
  })

  it('adds no local line to a USD record', () => {
    const m = byKey(property({ currency: 'USD', askingPrice: 5_000_000, askingPriceUSD: 5_000_000, netIncome: 400_000, netIncomeUSD: 400_000 }))
    expect(m.price).toMatchObject({ value: 'USD 5m', notes: [] })
    expect(m.income).toMatchObject({ value: 'USD 400k', notes: ['Passing rent'] })
  })

  it('shows "Not stated", not the local figure, if the USD figure is missing', () => {
    const m = byKey(property({ askingPriceUSD: null, netIncomeUSD: null }))
    expect(m.price).toMatchObject({ value: NOT_STATED, notes: [] })
    expect(m.income).toMatchObject({ value: NOT_STATED, notes: [] })
  })

  it('uses the size note when there is no floor area, and as a note when there is one', () => {
    expect(byKey(property({ sizeSqm: null, sizeNote: '193 beds' })).size).toMatchObject({ value: '193 beds', notes: [] })
    expect(byKey(property({ sizeNote: 'Plus car park' })).size).toMatchObject({ value: '2,765 sqm', notes: ['Plus car park'] })
  })

  it('shows the tenure note beside the tenure', () => {
    const m = byKey(property({ tenure: 'Leasehold', tenureNote: '999 years from 1990' }))
    expect(m.tenure).toMatchObject({ value: 'Leasehold', notes: ['999 years from 1990'] })
  })

  it('drops the income basis when there is no income', () => {
    expect(byKey(property({ netIncome: null, netIncomeUSD: null })).income.notes).toEqual([])
  })
})

describe('leaseMetrics', () => {
  it('returns nothing when no lease figure is stated', () => {
    expect(leaseMetrics(property())).toEqual([])
  })

  it('returns only the stated figures, with WAULT explained', () => {
    const cells = leaseMetrics(property({ leaseYearsRemaining: 120, occupancyPct: 97.5, waultYears: 6.1 }))
    expect(cells.map((c) => [c.label, c.value])).toEqual([
      ['Leasehold Term Remaining', '120 years'],
      ['Occupancy', '97.5%'],
      ['WAULT', '6.1 years'],
    ])
    expect(cells[2].notes).toEqual(['Average lease length remaining'])
  })
})

describe('tenantList', () => {
  it('splits the semicolon list and trims each name', () => {
    expect(tenantList(property({ tenants: 'Aldi; B&M;  Greggs ' }))).toEqual(['Aldi', 'B&M', 'Greggs'])
  })

  it('keeps commas inside one tenant', () => {
    expect(tenantList(property({ tenants: 'VP, to Q1 2025' }))).toEqual(['VP, to Q1 2025'])
  })

  it('says Vacant when no tenants are named and the property is vacant', () => {
    expect(tenantList(property({ vacant: true }))).toEqual(['Vacant'])
  })

  it('returns an empty list when tenants are not stated', () => {
    expect(tenantList(property())).toEqual([])
  })
})

describe('dataLabel', () => {
  it('labels a real record and cites its source', () => {
    expect(dataLabel(property())).toEqual({
      kind: 'Knight Frank brochure data',
      source: 'Brochure, page 3, London West End',
    })
  })

  it('labels a fictional record with no source', () => {
    expect(dataLabel(property({ isSampleData: true, source: null }))).toEqual({ kind: 'Fictional sample data', source: null })
  })

  it('never shows internal source notes', () => {
    const label = dataLabel(property({ sourceNotes: ['Internal remark'] }))
    expect(JSON.stringify(label)).not.toContain('Internal remark')
  })
})

describe('propertyHref', () => {
  it('encodes the dashboard address so it reads back unchanged', () => {
    const from = '/region/uk?class=offices&minYield=6'
    const href = propertyHref('uk-012', from)
    expect(href).toBe('/property/uk-012?from=%2Fregion%2Fuk%3Fclass%3Doffices%26minYield%3D6')
    expect(new URLSearchParams(href.split('?')[1]).get('from')).toBe(from)
  })
})

describe('backLink', () => {
  const backHref = (from: string | null, region: Region) => backLink(from, region).href

  it('returns a valid dashboard address unchanged, filters included', () => {
    expect(backLink('/region/uk?class=offices', 'UK')).toEqual({
      href: '/region/uk?class=offices',
      label: 'Back to Results',
    })
  })

  it('falls back to the property region when from is missing', () => {
    expect(backLink(null, 'Middle East')).toEqual({ href: '/region/middle-east', label: 'Back to Results' })
  })

  it('falls back when from is empty', () => {
    expect(backHref('', 'UK')).toBe('/region/uk')
  })

  it('falls back when from is not a dashboard path', () => {
    expect(backHref('/regions', 'Europe')).toBe('/region/europe')
    expect(backHref('/property/uk-001', 'UK')).toBe('/region/uk')
  })

  it('falls back when from starts with //', () => {
    expect(backHref('//evil.example/region/uk', 'UK')).toBe('/region/uk')
  })

  it('falls back when from contains a protocol', () => {
    expect(backHref('https://evil.example/region/uk', 'UK')).toBe('/region/uk')
    expect(backHref('/region/uk?next=https://evil.example', 'UK')).toBe('/region/uk')
  })

  it('goes back to the Favourites page when the property was opened from there', () => {
    expect(backLink('/favourites', 'Asia')).toEqual({ href: '/favourites', label: 'Back to Favourites' })
  })

  it('trusts only the exact Favourites path', () => {
    for (const from of ['/favourites?x=1', '/favouritesX', '/favourites/', '//favourites', 'https://evil.example/favourites']) {
      expect(backLink(from, 'UK')).toEqual({ href: '/region/uk', label: 'Back to Results' })
    }
  })

  it('goes back to the Compare page when the property was opened from there', () => {
    expect(backLink('/compare', 'Asia')).toEqual({ href: '/compare', label: 'Back to Compare' })
  })

  it('trusts only the exact Compare path', () => {
    for (const from of ['/compare/x', '/compare?x=1', '/compareX', '/compare/', '//compare', 'https://example.com/compare']) {
      expect(backLink(from, 'UK')).toEqual({ href: '/region/uk', label: 'Back to Results' })
    }
  })
})
