import { describe, expect, it } from 'vitest'
import raw from '@/data/properties.json'
import type { Property } from '@/types/property'
import { answerQuestion, type AnswerContext } from './assistantAnswers'
import type { PropertyFilters } from './filters'
import { parseQuery } from './queryParser'
import { buildVocabulary } from './vocabulary'

const all = raw as unknown as Property[]
const vocabulary = buildVocabulary(all)
const ask = (text: string, context: AnswerContext = {}, properties: Property[] = all) =>
  answerQuestion(properties, parseQuery(text, { vocabulary, ...context }), context)
const uk: AnswerContext = { regionSlug: 'uk' }
const view = (filters: Partial<PropertyFilters>): AnswerContext => ({ regionSlug: 'uk', filters: { sort: 'yield-desc', ...filters } })

// Made-up records for exact null cases. No region slug is given, so the answer uses the list as is.
const make = (name: string, over: Partial<Property> = {}): Property => ({ ...all[0], name, id: name, currency: 'GBP', ...over })

describe('count questions', () => {
  it('counts across the whole region, ignoring the filters on screen', () => {
    expect(ask('How many are freehold?', view({ assetClass: 'Offices' })).text).toBe('There are 42 freehold opportunities in the United Kingdom, out of 48.')
  })

  it('counts only the results on screen when the text says "these"', () => {
    expect(ask('How many of these are freehold?', view({ assetClass: 'Offices' })).text).toBe(
      'There are 11 freehold opportunities shown, out of 12 shown.',
    )
  })

  it('names the region again when the count is for a country inside it', () => {
    expect(ask('How many are there in Scotland?', uk).text).toBe('There are 5 opportunities in Scotland, out of 48 in the United Kingdom.')
  })
})

describe('average and total questions', () => {
  it('skips nulls and says how many records the average covers', () => {
    expect(ask('What is the average yield?', uk).text).toBe(
      'The average yield of opportunities in the United Kingdom is 7.7%, across 37 of 48 with a stated yield.',
    )
  })

  it('uses the region named in the question, not the one on screen', () => {
    expect(ask('average yield of offices in the UK', { regionSlug: 'europe' }).text).toBe(
      'The average yield of offices in the United Kingdom is 9.6%, across 10 of 12 with a stated yield.',
    )
  })

  it('averages only the results on screen for "these"', () => {
    expect(ask('average yield of these', view({ assetClass: 'Offices' })).text).toBe(
      'The average yield of the opportunities shown is 9.6%, across 10 of 12 with a stated yield.',
    )
  })

  it('totals in USD even when every record shares a local currency', () => {
    expect(ask('total asking value of offices in the UK', uk).text).toBe(
      'The total asking price of offices in the United Kingdom is USD 297.94m, across 11 of 12 with a stated asking price.',
    )
  })

  it('averages across currencies in USD', () => {
    expect(ask('What is the average asking price?').text).toBe(
      'The average asking price of opportunities across all regions is USD 75.21m, across 94 of 95 with a stated asking price.',
    )
  })

  it('never treats a null as zero', () => {
    const list = [make('A', { yieldPct: 5 }), make('B', { yieldPct: null }), make('C', { yieldPct: 7 })]
    expect(ask('average yield', {}, list).text).toBe('The average yield of opportunities across all regions is 6.0%, across 2 of 3 with a stated yield.')
    const income = [make('A', { netIncomeUSD: 1_000_000 }), make('B', { netIncomeUSD: null })]
    expect(ask('total net income', {}, income).text).toBe(
      'The total net income of opportunities across all regions is USD 1m, across 1 of 2 with a stated net income.',
    )
  })

  it('says so when no record states the figure', () => {
    const list = [make('A', { yieldPct: null }), make('B', { yieldPct: null })]
    expect(ask('average yield', {}, list).text).toBe('None of the 2 opportunities across all regions has a stated yield.')
  })
})

describe('ranking questions', () => {
  it('names the top record, its figure and the coverage', () => {
    const a = ask('Which office has the highest yield?', uk)
    expect(a.text).toBe('Durr HQ has the highest yield of offices in the United Kingdom, at 14.0%, among the 10 of 12 with a stated yield.')
    expect(a.propertyId).toBe('uk-019')
  })

  it('answers the longest lease from WAULT', () => {
    expect(ask('Which has the longest lease?', uk).text).toBe(
      'Tracerco Measurement Technology Centre has the longest lease (WAULT) of opportunities in the United Kingdom, at 25 years, among the 35 of 48 with a stated WAULT.',
    )
  })

  it('answers the lowest yield, which is not a sort option', () => {
    expect(ask('What is the lowest yield?', uk).text).toBe(
      '88 Jermyn Street has the lowest yield of opportunities in the United Kingdom, at 3.3%, among the 37 of 48 with a stated yield.',
    )
  })

  it('ranks only the results on screen for "these"', () => {
    expect(ask('Which of these has the highest yield?', view({ country: 'Scotland' })).text).toBe(
      'Atrium Court has the highest yield of the opportunities shown, at 10.9%, among the 4 of 5 with a stated yield.',
    )
  })

  it('lists the top N with rows', () => {
    const a = ask('Which three offices have the highest yield?', uk)
    expect(a.text).toBe(
      'The 3 with the highest yield of offices in the United Kingdom are Durr HQ (14.0%), Jellicoe House (11.9%) and Vanbrugh House (11.2%), among the 10 of 12 with a stated yield.',
    )
    expect(a.rows?.map((r) => r.name)).toEqual(['Durr HQ', 'Jellicoe House', 'Vanbrugh House'])
  })

  it('says when records share the top figure', () => {
    const list = [make('Zulu', { yieldPct: 8 }), make('Alpha', { yieldPct: 8 }), make('Mike', { yieldPct: 6 })]
    expect(ask('Which has the highest yield?', {}, list).text).toBe('Alpha and Zulu share the highest yield of opportunities across all regions, at 8.0%.')
  })
})

describe('tell me about a property', () => {
  it('describes one property in a sentence, with income basis and tenure', () => {
    const a = ask('Tell me about Durr HQ')
    expect(a.text).toBe('Durr HQ is an office in Warwick, England: yielding 14.0%, asking USD 3.59m, net income USD 535k (passing rent), freehold.')
    expect(a.propertyId).toBe('uk-019')
  })

  it('offers candidates when the name is ambiguous', () => {
    const a = ask('Tell me about Premier Inn')
    expect(a.text).toBe('I found 2 properties matching "Premier Inn": Premier Inn, Hind Street and Premier Inn West Thurrock. Which one do you mean?')
    expect(a.candidates?.map((c) => c.name)).toEqual(['Premier Inn, Hind Street', 'Premier Inn West Thurrock'])
  })

  it('gives a confidential property the limited view', () => {
    expect(ask('Tell me about Navigli Offices').text).toBe('Navigli Offices is a confidential office in Milan, Italy. Request access to see its figures.')
  })
})

describe('compare', () => {
  it('returns the top three UK offices as table rows', () => {
    const a = ask('Compare the three highest-yielding office assets in the UK.', uk)
    expect(a.text).toBe('Comparing the top 3 offices in the United Kingdom by highest yield.')
    expect(a.rows?.map((r) => [r.name, r.city, r.yieldPct, r.tenure, r.waultYears])).toEqual([
      ['Durr HQ', 'Warwick', 14, 'Freehold', 2.5],
      ['Jellicoe House', 'Southampton', 11.88, 'Freehold', 2.4],
      ['Vanbrugh House', 'Southampton', 11.21, 'Freehold', 5.3],
    ])
  })

  it('says when there is only one record to compare', () => {
    const a = ask('Compare leasehold offices in the UK', uk)
    expect(a.text).toBe('Only 1 leasehold office in the United Kingdom matches, so there is nothing to compare it with.')
    expect(a.rows?.map((r) => r.name)).toEqual(['10 Throgmorton Avenue'])
  })

  it('says when nothing matches', () => {
    expect(ask('Compare hotels in Europe above 9%').text).toBe('There is nothing to compare: no hotels in Europe yielding 9% and above match.')
  })
})
