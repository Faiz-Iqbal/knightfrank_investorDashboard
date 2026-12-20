import { describe, expect, it } from 'vitest'
import raw from '@/data/properties.json'
import type { Property } from '@/types/property'
import { EXAMPLE_QUERIES } from './assistantReply'
import { runTurn, type TurnContext } from './assistantTurn'
import { DEFAULT_FILTERS, type PropertyFilters } from './filters'
import { buildVocabulary } from './vocabulary'

const properties = raw as unknown as Property[]
const vocabulary = buildVocabulary(properties)
const turn = (text: string, regionSlug = 'uk', filters: PropertyFilters = DEFAULT_FILTERS) =>
  runTurn(text, { regionSlug, filters, properties, vocabulary } satisfies TurnContext)
const IND = 'Industrial, Logistics & Data Centres'

describe('runTurn: the four brief queries', () => {
  it('1: logistics in Europe above 6.5% applies the filters to Europe', () => {
    const t = turn(EXAMPLE_QUERIES[0], 'europe')
    expect(t.action).toEqual({ kind: 'apply', regionSlug: 'europe', filters: { sort: 'yield-desc', assetClass: IND, minYield: 6.5 } })
    expect(t.reply.applied).toBe(true)
    expect(t.reply.text).toBe('Showing 3 industrial and logistics assets in Europe yielding 6.5% and above.')
  })

  it('2: hotels in the Middle East, asked from the UK, moves to the Middle East', () => {
    const t = turn(EXAMPLE_QUERIES[1], 'uk')
    expect(t.action.kind).toBe('apply')
    if (t.action.kind !== 'apply') return
    expect(t.action.regionSlug).toBe('middle-east')
    expect(t.action.filters.assetClass).toBe('Hotels')
    expect(t.reply.chips.map((c) => c.key)).toContain('region')
  })

  it('3: a compare applies the top three offices and replies in text', () => {
    const t = turn(EXAMPLE_QUERIES[2], 'uk')
    expect(t.action).toEqual({ kind: 'apply', regionSlug: 'uk', filters: { sort: 'yield-desc', assetClass: 'Offices', limit: 3 } })
    expect(t.reply.text).toBe('Comparing the top 3 offices in the United Kingdom by highest yield.')
    expect(t.reply.rows.map((r) => r.name)).toEqual(['Durr HQ', 'Jellicoe House', 'Vanbrugh House'])
  })

  it('4: the long query applies every part', () => {
    const t = turn(EXAMPLE_QUERIES[3], 'europe')
    expect(t.action.kind).toBe('apply')
    if (t.action.kind !== 'apply') return
    expect(t.action.filters).toMatchObject({ assetClass: IND, incomeProducing: true, tenure: ['Freehold'], minYield: 6 })
    expect(t.reply.suggestions).toEqual([])
    expect(t.reply.examples).toEqual([])
  })
})

describe('runTurn: other kinds of turn', () => {
  it('a question is answered in the thread and leaves the cards alone', () => {
    const t = turn('Which is the cheapest hotel in Asia?', 'uk')
    expect(t.action).toEqual({ kind: 'none' })
    expect(t.reply.applied).toBe(false)
    expect(t.reply.text).toMatch(/lowest asking price of hotels in Asia/)
    expect(t.reply.rows).toEqual([])
  })

  it('only a compare carries table rows: a search and a ranking question do not', () => {
    expect(turn(EXAMPLE_QUERIES[0], 'europe').reply.rows).toEqual([])
    expect(turn('Which three offices have the highest yield?', 'uk').reply.rows).toEqual([])
  })

  it('a compare row keeps a missing figure as null, never zero', () => {
    const t = turn('Compare the three highest-yielding hotels in the UK', 'uk')
    expect(t.reply.rows).toHaveLength(3)
    expect(t.reply.rows.some((r) => r.sizeSqm === null)).toBe(true)
  })

  it('a sentence with an unknown word leaves the cards alone, keeps what it read and offers 3 examples', () => {
    const t = turn('show me castles in Europe', 'uk')
    expect(t.action).toEqual({ kind: 'none' })
    expect(t.reply.applied).toBe(false)
    expect(t.reply.chips.map((c) => c.label)).toEqual(['Region: Europe'])
    expect(t.reply.examples).toHaveLength(3)
    expect(t.reply.text).toMatch(/"castles"/)
  })

  it('zero results still apply, and offer recoveries', () => {
    const t = turn('offices in the UK yielding above 30%', 'uk')
    expect(t.action.kind).toBe('apply')
    expect(t.reply.text).toMatch(/^No offices in the United Kingdom/)
    expect(t.reply.suggestions.length).toBeGreaterThan(0)
    expect(t.reply.suggestions[0].label).toMatch(/^Remove the yield filter to see \d+$/)
  })

  it('"start again" resets', () => {
    expect(turn('start again', 'uk', { sort: 'price-asc', minYield: 6 }).action).toEqual({ kind: 'reset' })
  })

  it('a refinement keeps the filters on screen', () => {
    const t = turn('only freehold', 'uk', { sort: 'yield-desc', assetClass: 'Offices' })
    expect(t.action).toEqual({ kind: 'apply', regionSlug: 'uk', filters: { sort: 'yield-desc', assetClass: 'Offices', tenure: ['Freehold'] } })
  })
})
