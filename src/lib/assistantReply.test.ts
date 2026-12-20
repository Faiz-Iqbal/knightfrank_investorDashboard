import { describe, expect, it } from 'vitest'
import raw from '@/data/properties.json'
import type { Property } from '@/types/property'
import { EXAMPLE_QUERIES, buildReply, recoverySuggestions } from './assistantReply'
import { applyFilters, getRegionProperties, type PropertyFilters } from './filters'
import { parseQuery, type ParseContext } from './queryParser'
import { buildVocabulary } from './vocabulary'

const all = raw as unknown as Property[]
const vocabulary = buildVocabulary(all)
const reply = (text: string, context: Omit<ParseContext, 'vocabulary'> = {}) =>
  buildReply(parseQuery(text, { vocabulary, ...context }), all, context)
const IND = 'Industrial, Logistics & Data Centres'

describe('search replies use real counts', () => {
  it('brief query 1', () => {
    expect(reply('Show me all logistics assets in Europe yielding above 6.5%.', { regionSlug: 'europe' }).text).toBe(
      'Showing 3 industrial and logistics assets in Europe yielding 6.5% and above.',
    )
  })

  it('brief query 2, with the price in the currency it was typed in', () => {
    expect(reply('What hotels are available in the Middle East below AED 500 million?', { regionSlug: 'uk' }).text).toBe(
      'Showing 1 hotel in the Middle East priced up to AED 500m.',
    )
  })

  it('brief query 4', () => {
    const text = 'Show me income-producing logistics investments in Europe between €50m and €150m, above 6%, excluding leasehold.'
    expect(reply(text, { regionSlug: 'europe' }).text).toBe(
      'Showing 2 freehold income-producing industrial and logistics assets in Europe priced €50m to €150m, yielding 6% and above.',
    )
  })

  it('brief query 3 is a compare, answered with a table', () => {
    const r = reply('Compare the three highest-yielding office assets in the UK.', { regionSlug: 'uk' })
    expect(r.text).toBe('Comparing the top 3 offices in the United Kingdom by highest yield.')
    expect(r.rows).toHaveLength(3)
  })

  it('mentions a limit or a sort other than the default', () => {
    expect(reply('top 5 offices in the UK by income').text).toBe('Showing the top 5 offices in the United Kingdom by net income.')
    expect(reply('Show me the cheapest hotels in Europe').text).toBe('Showing 1 hotel in Europe, sorted by lowest price.')
  })

  it('describes the merged filters after a refinement', () => {
    const context = { regionSlug: 'europe', filters: { sort: 'yield-desc', assetClass: IND, minYield: 6.5 } as PropertyFilters }
    expect(reply('only freehold', context).text).toBe('Showing 2 freehold industrial and logistics assets in Europe yielding 6.5% and above.')
  })

  it('confirms a reset', () => {
    expect(reply('start again', { regionSlug: 'uk' }).text).toBe('Starting again: all filters are cleared.')
  })

  it('passes questions to the answer engine', () => {
    expect(reply('How many are freehold?', { regionSlug: 'uk' }).text).toBe('There are 42 freehold opportunities in the United Kingdom, out of 48.')
  })
})

describe('zero results', () => {
  it('says nothing matches and offers the removal that finds something', () => {
    const r = reply('hotels in Europe above 9%')
    expect(r.text).toBe('No hotels in Europe yielding 9% and above match; remove the yield filter to see 1.')
    expect(r.suggestions?.map((s) => [s.key, s.label])).toEqual([['yield', 'Remove the yield filter to see 1']])
    expect(r.suggestions?.[0].filters).toEqual({ sort: 'yield-desc', assetClass: 'Hotels' })
  })

  it('recounts with each filter removed through filters.ts, largest first, dropping removals that still find nothing', () => {
    const uk = getRegionProperties(all, 'uk')
    // Every UK hotel is freehold, so leasehold hotels yielding 7% and above find nothing.
    const f: PropertyFilters = { sort: 'yield-desc', assetClass: 'Hotels', tenure: ['Leasehold'], minYield: 7 }
    expect(applyFilters(uk, f)).toHaveLength(0)
    const suggestions = recoverySuggestions(uk, f)
    expect(suggestions.length).toBeGreaterThan(0)
    expect(suggestions.map((s) => s.key)).not.toContain('yield')
    for (const s of suggestions) {
      expect(s.count).toBe(applyFilters(uk, s.filters).length)
      expect(s.count).toBeGreaterThan(0)
    }
    expect(suggestions.map((s) => s.count)).toEqual([...suggestions.map((s) => s.count)].sort((a, b) => b - a))
  })
})

describe('when the question is not understood', () => {
  it('names the unknown words, keeps the understood chips and offers three brief examples', () => {
    const parsed = parseQuery('show me castles in Europe', { vocabulary })
    const r = buildReply(parsed, all)
    expect(r.text).toBe('Sorry, I did not understand "castles", so the results are unchanged; the parts I did understand are shown below.')
    expect(parsed.understood).toEqual([{ key: 'region', label: 'Region: Europe' }])
    expect(r.examples).toHaveLength(3)
    for (const e of r.examples ?? []) expect(EXAMPLE_QUERIES).toContain(e)
  })

  it('says so when nothing at all was understood', () => {
    expect(reply('purple elephants').text).toBe('Sorry, I did not understand "purple" and "elephants", so the results are unchanged.')
    expect(reply('show me some opportunities please').text).toBe('Sorry, I could not work out what to search for, so the results are unchanged.')
  })

  it('never offers an example that does not itself work', () => {
    for (const e of EXAMPLE_QUERIES) expect(parseQuery(e, { vocabulary }).ok, e).toBe(true)
  })
})
