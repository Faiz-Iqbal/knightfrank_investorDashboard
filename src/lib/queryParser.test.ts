import { describe, expect, it } from 'vitest'
import raw from '@/data/properties.json'
import type { Property } from '@/types/property'
import { DEFAULT_FILTERS, applyFilters, getRegionProperties, type PropertyFilters } from './filters'
import { parseQuery, type ParseContext } from './queryParser'
import { buildVocabulary } from './vocabulary'

const all = raw as unknown as Property[]
const vocabulary = buildVocabulary(all)
const parse = (text: string, context: Omit<ParseContext, 'vocabulary'> = {}) => parseQuery(text, { vocabulary, ...context })
const results = (slug: string, f: PropertyFilters) => applyFilters(getRegionProperties(all, slug), f).map((p) => p.name)
const IND = 'Industrial, Logistics & Data Centres'

describe('the four brief queries', () => {
  it('1. logistics in Europe yielding above 6.5%', () => {
    const r = parse('Show me all logistics assets in Europe yielding above 6.5%.', { regionSlug: 'europe' })
    expect(r).toEqual({
      ok: true,
      intent: 'search',
      mode: 'replace',
      regionSlug: 'europe',
      regionChanged: false,
      filters: { sort: 'yield-desc', assetClass: IND, minYield: 6.5 },
      parts: { regionSlug: 'europe', assetClass: IND, minYield: 6.5 },
      understood: [
        { key: 'region', label: 'Region: Europe' },
        { key: 'assetClass', label: `Asset Class: ${IND}` },
        { key: 'yield', label: 'Yield: 6.5% and above' },
      ],
      scope: 'region',
      unrecognised: [],
    })
    // Inclusive bound: Rhine Gateway at 6.6% is in, and so would be a record at exactly 6.5%.
    expect(results('europe', r.filters)).toEqual(['Scheldt Port Distribution Centre', 'Vistula Data Centre', 'Rhine Gateway Logistics Park'])
  })

  it('2. hotels in the Middle East below AED 500 million, asked from the UK', () => {
    const r = parse('What hotels are available in the Middle East below AED 500 million?', { regionSlug: 'uk' })
    expect(r).toEqual({
      ok: true,
      intent: 'search',
      mode: 'replace',
      regionSlug: 'middle-east',
      regionChanged: true,
      filters: { sort: 'yield-desc', assetClass: 'Hotels', maxPrice: 136.15 },
      parts: {
        regionSlug: 'middle-east',
        assetClass: 'Hotels',
        maxPrice: 136.15,
        priceMoney: { max: { amount: 500_000_000, currency: 'AED' } },
      },
      understood: [
        { key: 'region', label: 'Region: Middle East' },
        { key: 'assetClass', label: 'Asset Class: Hotels' },
        { key: 'price', label: 'Price: Up to AED 500m (USD 136.15m)' },
      ],
      scope: 'region',
      unrecognised: [],
    })
    expect(results('middle-east', r.filters)).toEqual(['Palm Crescent Beach Hotel'])
  })

  it('3. compare the three highest-yielding UK offices', () => {
    const r = parse('Compare the three highest-yielding office assets in the UK.', { regionSlug: 'uk' })
    expect(r).toEqual({
      ok: true,
      intent: 'compare',
      mode: 'replace',
      regionSlug: 'uk',
      regionChanged: false,
      filters: { sort: 'yield-desc', assetClass: 'Offices', limit: 3 },
      parts: { sort: 'yield-desc', limit: 3, regionSlug: 'uk', assetClass: 'Offices' },
      understood: [
        { key: 'region', label: 'Region: United Kingdom' },
        { key: 'assetClass', label: 'Asset Class: Offices' },
        { key: 'sort', label: 'Sort: Highest Yield' },
        { key: 'limit', label: 'Top 3' },
      ],
      scope: 'region',
      unrecognised: [],
    })
    expect(results('uk', r.filters)).toEqual(['Durr HQ', 'Jellicoe House', 'Vanbrugh House'])
  })

  it('4. income-producing European logistics, €50m to €150m, above 6%, excluding leasehold', () => {
    const r = parse(
      'Show me income-producing logistics investments in Europe between €50m and €150m, above 6%, excluding leasehold.',
      { regionSlug: 'europe' },
    )
    expect(r).toEqual({
      ok: true,
      intent: 'search',
      mode: 'replace',
      regionSlug: 'europe',
      regionChanged: false,
      filters: {
        sort: 'yield-desc',
        assetClass: IND,
        incomeProducing: true,
        minPrice: 54,
        maxPrice: 162,
        minYield: 6,
        tenure: ['Freehold'],
      },
      parts: {
        tenure: ['Freehold'],
        incomeProducing: true,
        regionSlug: 'europe',
        assetClass: IND,
        minPrice: 54,
        maxPrice: 162,
        minYield: 6,
        priceMoney: { min: { amount: 50_000_000, currency: 'EUR' }, max: { amount: 150_000_000, currency: 'EUR' } },
      },
      understood: [
        { key: 'region', label: 'Region: Europe' },
        { key: 'assetClass', label: `Asset Class: ${IND}` },
        { key: 'price', label: 'Price: €50m to €150m (USD 54m to 162m)' },
        { key: 'yield', label: 'Yield: 6% and above' },
        { key: 'tenure-freehold', label: 'Freehold' },
        { key: 'incomeProducing', label: 'Income-Producing' },
      ],
      scope: 'region',
      unrecognised: [],
    })
    // Scheldt Port is leasehold, so it drops out.
    expect(results('europe', r.filters)).toEqual(['Vistula Data Centre', 'Rhine Gateway Logistics Park'])
  })
})

describe('natural phrasing never fails', () => {
  it.each([
    ['Show me some good investments in Europe', { regionSlug: 'europe' }],
    ['Can you list the best hotels in the UK please', { regionSlug: 'uk', assetClass: 'Hotels' }],
    ["I'm looking for freehold offices in Scotland", { regionSlug: 'uk', country: 'Scotland', assetClass: 'Offices', tenure: ['Freehold'] }],
    ['I’m looking for freehold offices in Scotland', { regionSlug: 'uk', country: 'Scotland', assetClass: 'Offices', tenure: ['Freehold'] }],
    ['What opportunities are there in Asia', { regionSlug: 'asia' }],
    ['Give me all retail assets in Australia above 5%', { regionSlug: 'australia', assetClass: 'Retail', minYield: 5 }],
  ])('%s', (text, expected) => {
    const r = parse(text)
    expect(r.ok, r.unrecognised.join(', ')).toBe(true)
    expect(r.parts).toEqual(expected)
  })

  it('reads "best" and "top" as filler unless they rank something', () => {
    expect(parse('the best hotels in the UK').parts.sort).toBeUndefined()
    expect(parse('best-yielding hotels in the UK').parts.sort).toBe('yield-desc')
  })
})

describe('the USA', () => {
  it('does not read lowercase "us" as the USA', () => {
    const r = parse('show us offices', { regionSlug: 'uk' })
    expect(r.ok).toBe(true)
    expect(r.parts).toEqual({ assetClass: 'Offices' })
    expect(r.regionSlug).toBe('uk')
  })

  it.each(['offices in the US', 'USA hotels', 'offices in the U.S.', 'hotels in America', 'offices in the United States'])(
    '%s means the USA',
    (text) => {
      expect(parse(text).parts.regionSlug).toBe('usa')
    },
  )
})

describe('synonyms', () => {
  it.each([
    ['warehouses in Europe', IND],
    ['distribution centres in Europe', IND],
    ['data centres in Asia', IND],
    ['industrial in the UK', IND],
    ['hospitality in Europe', 'Hotels'],
    ['shopping centres in the UK', 'Retail'],
    ['high street shops in the UK', 'Retail'],
    ['mixed-use in Europe', 'Mixed Use'],
    ['other assets in Europe', 'Other'],
  ])('%s', (text, assetClass) => {
    const r = parse(text)
    expect(r.ok, r.unrecognised.join(', ')).toBe(true)
    expect(r.parts.assetClass).toBe(assetClass)
  })

  it.each([
    ['offices in the United Kingdom', 'uk'],
    ['offices in Britain', 'uk'],
    ['hotels in the Gulf', 'middle-east'],
    ['GCC offices', 'middle-east'],
    ['UAE hotels', 'middle-east'],
    ['hotels in the rest of the world', 'rest-of-the-world'],
    ['logistics in Latin America', 'rest-of-the-world'],
  ])('%s', (text, slug) => {
    expect(parse(text).parts.regionSlug).toBe(slug)
  })
})

describe('countries and cities from the data', () => {
  it('reads England and Scotland as countries in the UK region', () => {
    expect(parse('offices in Scotland').parts).toEqual({ regionSlug: 'uk', country: 'Scotland', assetClass: 'Offices' })
    expect(parse('retail in England').parts.country).toBe('England')
  })

  it('reads a city and its region', () => {
    expect(parse('hotels in Dubai').parts).toEqual({ regionSlug: 'middle-east', city: 'Dubai', assetClass: 'Hotels' })
  })

  it('prefers the longer name: South Africa is a country, Mexico City a city', () => {
    expect(parse('offices in South Africa').parts).toMatchObject({ regionSlug: 'africa', country: 'South Africa' })
    expect(parse('hotels in Mexico City').parts).toMatchObject({ regionSlug: 'rest-of-the-world', city: 'Mexico City' })
    expect(parse('hotels in Mexico City').parts.country).toBeUndefined()
  })

  it('matches names with or without accents', () => {
    expect(parse('logistics in São Paulo').parts.city).toBe('São Paulo')
    expect(parse('logistics in sao paulo').parts.city).toBe('São Paulo')
  })

  it('treats Australia as the region, not also a country filter', () => {
    expect(parse('offices in Australia').parts).toEqual({ regionSlug: 'australia', assetClass: 'Offices' })
  })

  it('reports a city that is not in the named region instead of applying it', () => {
    const r = parse('hotels in Dubai in Europe')
    expect(r.ok).toBe(false)
    expect(r.parts.regionSlug).toBe('europe')
    expect(r.unrecognised).toEqual(['dubai'])
  })
})

describe('money', () => {
  it.each([
    ['offices under €50m', 54, 'Price: Up to €50m (USD 54m)'],
    ['offices under AED 500 million', 136.15, 'Price: Up to AED 500m (USD 136.15m)'],
    ['offices under $1.2bn', 1200, 'Price: Up to USD 1,200m'],
    ['offices under £5m', 6.35, 'Price: Up to £5m (USD 6.35m)'],
    ['offices under 500k', 0.5, 'Price: Up to USD 0.5m'],
    ['offices under 5 million euros', 5.4, 'Price: Up to €5m (USD 5.4m)'],
    ['offices under USD 20m', 20, 'Price: Up to USD 20m'],
  ])('%s', (text, maxPrice, label) => {
    const r = parse(text)
    expect(r.ok, r.unrecognised.join(', ')).toBe(true)
    expect(r.filters.maxPrice).toBe(maxPrice)
    expect(r.understood.find((c) => c.key === 'price')?.label).toBe(label)
  })

  it('reads a money figure with no comparator as a budget', () => {
    expect(parse('€50m logistics').filters).toMatchObject({ maxPrice: 54 })
  })

  it('reads income or rent before a number as net income, not price', () => {
    const r = parse('offices with net income above £1m')
    expect(r.filters.minNetIncome).toBe(1.27)
    expect(r.filters.minPrice).toBeUndefined()
    expect(r.understood.find((c) => c.key === 'income')?.label).toBe('Net Income: £1m and above (USD 1.27m)')
    expect(parse('offices with rent of at least $2m').filters.minNetIncome).toBe(2)
  })

  it('reports a maximum income, which the filters cannot express, rather than guessing', () => {
    const r = parse('offices with income under £1m')
    expect(r.ok).toBe(false)
    expect(r.unrecognised).toEqual(['£1m'])
  })
})

describe('comparators and ranges', () => {
  it.each(['above', 'over', 'more than', 'greater than', 'at least', 'minimum', 'from'])('%s gives a minimum', (word) => {
    expect(parse(`offices ${word} $10m`).filters).toMatchObject({ minPrice: 10 })
  })

  it.each(['below', 'under', 'less than', 'up to', 'at most', 'no more than', 'maximum'])('%s gives a maximum', (word) => {
    expect(parse(`offices ${word} $10m`).filters).toMatchObject({ maxPrice: 10 })
  })

  it.each([
    ['offices yielding between 5% and 7%', { minYield: 5, maxYield: 7 }],
    ['offices yielding between 5 and 7%', { minYield: 5, maxYield: 7 }],
    ['offices yielding 6-8%', { minYield: 6, maxYield: 8 }],
    ['offices from €20m to €40m', { minPrice: 21.6, maxPrice: 43.2 }],
    ['offices between 50 and 150m euros', { minPrice: 54, maxPrice: 162 }],
    ['offices €10m to 20m', { minPrice: 10.8, maxPrice: 21.6 }],
  ])('%s', (text, expected) => {
    const r = parse(text)
    expect(r.ok, r.unrecognised.join(', ')).toBe(true)
    expect(r.filters).toMatchObject(expected)
  })

  it('reads a bare percent as a minimum yield and sizes in sqm', () => {
    expect(parse('7% yield offices').filters).toMatchObject({ minYield: 7 })
    expect(parse('offices yielding above 6.5').filters).toMatchObject({ minYield: 6.5 })
    expect(parse('logistics over 10,000 sqm').filters).toMatchObject({ minSize: 10000 })
    expect(parse('offices under 5,000 square metres').filters).toMatchObject({ maxSize: 5000 })
    expect(parse('offices 2,000 sq m or more').filters).toMatchObject({ minSize: 2000 })
  })

  it('reads trailing comparators such as "or less" and "and above"', () => {
    expect(parse('offices €10m or less').filters).toMatchObject({ maxPrice: 10.8 })
    expect(parse('offices 6% and above').filters).toMatchObject({ minYield: 6 })
  })
})

describe('tenure and exclusions', () => {
  it.each([
    ['freehold only offices', ['Freehold']],
    ['only freehold offices', ['Freehold']],
    ['offices excluding leasehold', ['Freehold']],
    ['offices, not leasehold', ['Freehold']],
    ['offices, no leasehold', ['Freehold']],
    ['offices excluding freehold', ['Leasehold']],
    ['leasehold offices', ['Leasehold']],
  ])('%s', (text, tenure) => {
    const r = parse(text)
    expect(r.ok, r.unrecognised.join(', ')).toBe(true)
    expect(r.filters.tenure).toEqual(tenure)
  })
})

describe('ranking and number words', () => {
  it.each([
    ['top 5 offices by income', { sort: 'income-desc', limit: 5 }],
    ['the cheapest hotels', { sort: 'price-asc' }],
    ['the largest logistics assets', { sort: 'size-desc' }],
    ['offices sorted by net income', { sort: 'income-desc' }],
    ['the two most expensive offices', { sort: 'price-desc', limit: 2 }],
    ['top ten offices', { sort: 'yield-desc', limit: 10 }],
    ['the five highest yielding hotels', { sort: 'yield-desc', limit: 5 }],
  ])('%s', (text, expected) => {
    const r = parse(text)
    expect(r.ok, r.unrecognised.join(', ')).toBe(true)
    expect(r.filters).toMatchObject(expected)
  })

  it('compares the top three when no number is given', () => {
    const r = parse('Compare offices in the UK')
    expect(r.intent).toBe('compare')
    expect(r.filters.limit).toBe(3)
  })
})

describe('refine versus replace', () => {
  const current: PropertyFilters = { sort: 'yield-desc', assetClass: IND, minYield: 6.5 }
  const ctx = { regionSlug: 'europe', filters: current }

  it.each([
    ['only freehold', { ...current, tenure: ['Freehold'] }],
    ['under €100m', { ...current, maxPrice: 108 }],
    ['also hotels', { ...current, assetClass: 'Hotels' }],
    ['now sort by net income', { ...current, sort: 'income-desc' }],
  ])('"%s" refines the filters on screen', (text, expected) => {
    const r = parse(text, ctx)
    expect(r.ok, r.unrecognised.join(', ')).toBe(true)
    expect(r.mode).toBe('refine')
    expect(r.filters).toEqual(expected)
  })

  it('"what about Scotland" refines and moves to the UK, keeping class and yield', () => {
    const r = parse('what about Scotland', ctx)
    expect(r).toMatchObject({ ok: true, mode: 'refine', regionSlug: 'uk', regionChanged: true })
    expect(r.filters).toEqual({ ...current, country: 'Scotland' })
  })

  it('drops a country from the old region when the region changes', () => {
    const r = parse('what about France', { regionSlug: 'uk', filters: { sort: 'yield-desc', country: 'England', assetClass: 'Retail' } })
    expect(r.filters).toEqual({ sort: 'yield-desc', country: 'France', assetClass: 'Retail' })
    expect(r.regionSlug).toBe('europe')
  })

  it('a full new request replaces the filters on screen', () => {
    const r = parse('Show me hotels in Dubai', ctx)
    expect(r.mode).toBe('replace')
    expect(r.filters).toEqual({ sort: 'yield-desc', assetClass: 'Hotels', city: 'Dubai' })
  })

  it('naming both what and where, with no verb, is a new request', () => {
    expect(parse('hotels in Dubai', ctx).mode).toBe('replace')
    expect(parse('Scotland', ctx).mode).toBe('refine')
  })
})

describe('start again', () => {
  it.each(['start again', 'Start over.', 'clear', 'Reset', 'clear all filters'])('"%s" clears everything', (text) => {
    const r = parse(text, { regionSlug: 'europe', filters: { sort: 'price-asc', assetClass: 'Hotels' } })
    expect(r).toMatchObject({ ok: true, intent: 'reset', mode: 'replace', regionSlug: 'europe', regionChanged: false })
    expect(r.filters).toEqual(DEFAULT_FILTERS)
    expect(r.understood).toEqual([])
  })

  it('"start again with ..." starts fresh with the new request', () => {
    const r = parse('start again with hotels', { regionSlug: 'europe', filters: { sort: 'price-asc', minYield: 7 } })
    expect(r.mode).toBe('replace')
    expect(r.filters).toEqual({ sort: 'yield-desc', assetClass: 'Hotels' })
  })
})

describe('descriptor words carry no filter but never fail', () => {
  it.each(['prime', 'modern', 'large', 'small', 'new', 'big', 'great', 'strong', 'attractive', 'premium', 'major', 'key', 'solid'])(
    'Show me %s offices in the UK',
    (word) => {
      const r = parse(`Show me ${word} offices in the UK`)
      expect(r.ok, r.unrecognised.join(', ')).toBe(true)
      expect(r.parts).toEqual({ regionSlug: 'uk', assetClass: 'Offices' })
    },
  )
})

describe('questions', () => {
  it('reads a ranking question, which carries its own filters and does not merge', () => {
    const r = parse('Which office has the longest lease?', { regionSlug: 'uk', filters: { sort: 'yield-desc', minYield: 8 } })
    expect(r).toMatchObject({
      ok: true,
      intent: 'question',
      mode: 'replace',
      scope: 'region',
      regionSlug: 'uk',
      question: { kind: 'ranking', field: 'wault', direction: 'desc', count: 1 },
    })
    expect(r.filters).toEqual({ sort: 'yield-desc', assetClass: 'Offices' })
  })

  it.each([
    ['Which has the highest yield?', { field: 'yield', direction: 'desc', count: 1 }],
    ['What is the lowest yield?', { field: 'yield', direction: 'asc', count: 1 }],
    ['Which three offices have the highest yield?', { field: 'yield', direction: 'desc', count: 3 }],
    ['Which is the cheapest hotel?', { field: 'price', direction: 'asc', count: 1 }],
    ['Which is the smallest?', { field: 'size', direction: 'asc', count: 1 }],
    ['Which has the longest leasehold term?', { field: 'leaseTerm', direction: 'desc', count: 1 }],
    ['lowest yielding offices', { field: 'yield', direction: 'asc', count: 1 }],
  ])('%s', (text, expected) => {
    const r = parse(text, { regionSlug: 'uk' })
    expect(r.ok, r.unrecognised.join(', ')).toBe(true)
    expect(r.question).toEqual({ kind: 'ranking', ...expected })
  })

  it('does not read a price as the count in a ranking question', () => {
    const r = parse('Which offices under £5 million have the highest yield?')
    expect(r.question).toEqual({ kind: 'ranking', field: 'yield', direction: 'desc', count: 1 })
    expect(r.filters.maxPrice).toBe(6.35)
  })

  it('keeps a sortable superlative in a request as a sort, not a question', () => {
    const r = parse('Show me the cheapest hotels in Europe')
    expect(r.intent).toBe('search')
    expect(r.filters.sort).toBe('price-asc')
  })

  it.each([
    ['How many are freehold?', { kind: 'count' }, { tenure: ['Freehold'] }],
    ['What is the average yield of offices in the UK?', { kind: 'average', field: 'yield' }, { assetClass: 'Offices' }],
    ['average asking price of hotels', { kind: 'average', field: 'price' }, { assetClass: 'Hotels' }],
    ['What is the total asking value?', { kind: 'total', field: 'price' }, {}],
    ['total net income of retail assets', { kind: 'total', field: 'income' }, { assetClass: 'Retail' }],
    ['total yield of offices', { kind: 'average', field: 'yield' }, { assetClass: 'Offices' }],
  ])('%s', (text, question, filters) => {
    const r = parse(text, { regionSlug: 'uk' })
    expect(r.ok, r.unrecognised.join(', ')).toBe(true)
    expect(r.question).toEqual(question)
    expect(r.filters).toEqual({ sort: 'yield-desc', ...filters })
  })

  it('uses the results on screen when the text says "these"', () => {
    expect(parse('How many of these are freehold?').scope).toBe('view')
    expect(parse('Which of them has the highest yield?').scope).toBe('view')
    expect(parse('average yield of the results shown').scope).toBe('view')
    expect(parse('How many are freehold?').scope).toBe('region')
  })

  it('"compare these" compares the results on screen', () => {
    const r = parse('compare these', { regionSlug: 'uk', filters: { sort: 'yield-desc', assetClass: 'Retail' } })
    expect(r).toMatchObject({ ok: true, intent: 'compare', mode: 'refine', scope: 'view' })
    expect(r.filters).toEqual({ sort: 'yield-desc', assetClass: 'Retail', limit: 3 })
  })
})

describe('tell me about a property', () => {
  it('finds an exact name, ignoring case', () => {
    const r = parse('Tell me about durr hq', { regionSlug: 'europe' })
    expect(r).toMatchObject({ ok: true, intent: 'question', question: { kind: 'about', name: 'durr hq', ids: ['uk-019'] } })
  })

  it('offers every candidate when a name is ambiguous', () => {
    const r = parse('tell me more about Premier Inn')
    const names = (r.question?.kind === 'about' ? r.question.ids : []).map((id) => all.find((p) => p.id === id)?.name)
    expect(names).toEqual(['Premier Inn, Hind Street', 'Premier Inn West Thurrock'])
  })

  it('reads "tell me about offices in Scotland" as a search, not a name', () => {
    const r = parse('Tell me about offices in Scotland')
    expect(r).toMatchObject({ ok: true, intent: 'search' })
    expect(r.parts).toEqual({ regionSlug: 'uk', country: 'Scotland', assetClass: 'Offices' })
  })
})

describe('what cannot be understood', () => {
  it('says so when nothing is understood', () => {
    const r = parse('purple elephants')
    expect(r.ok).toBe(false)
    expect(r.understood).toEqual([])
    expect(r.unrecognised).toEqual(['purple', 'elephants'])
  })

  it('is not ok when only filler words are given', () => {
    expect(parse('show me something').ok).toBe(false)
  })

  it('keeps the parts it did understand and lists the rest', () => {
    const r = parse('show me castles in Europe')
    expect(r.ok).toBe(false)
    expect(r.understood).toEqual([{ key: 'region', label: 'Region: Europe' }])
    expect(r.parts).toEqual({ regionSlug: 'europe' })
    expect(r.unrecognised).toEqual(['castles'])
  })

  it('reports a second asset class, because only one can be applied', () => {
    const r = parse('offices and hotels in the UK')
    expect(r.ok).toBe(false)
    expect(r.parts.assetClass).toBe('Offices')
    expect(r.unrecognised).toEqual(['hotels'])
  })

  it('reports a number it cannot place', () => {
    const r = parse('offices in 2024')
    expect(r.ok).toBe(false)
    expect(r.unrecognised).toEqual(['2024'])
  })

  it('works without a vocabulary, using the fixed region and class words', () => {
    const r = parseQuery('logistics in Europe')
    expect(r.ok).toBe(true)
    expect(r.parts).toEqual({ regionSlug: 'europe', assetClass: IND })
  })
})
