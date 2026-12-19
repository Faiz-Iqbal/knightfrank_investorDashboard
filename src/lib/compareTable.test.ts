import { describe, expect, it } from 'vitest'
import type { AnswerRow } from './assistantAnswers'
import { COMPARE_METRICS, NOT_STATED, compareCell } from './compareTable'
import { formatYears } from './format'

const row = (over: Partial<AnswerRow> = {}): AnswerRow => ({
  id: 'x',
  name: 'Durr HQ',
  city: 'London',
  country: 'England',
  yieldPct: 14,
  netIncome: 421000,
  incomeBasis: 'Passing rent',
  askingPrice: 2825000,
  priceType: 'asking',
  currency: 'GBP',
  sizeSqm: 2765,
  tenure: 'Freehold',
  waultYears: 2.5,
  confidential: false,
  ...over,
})

describe('compareCell', () => {
  it('formats every stated figure', () => {
    const r = row()
    expect(compareCell(r, 'yield')).toEqual({ value: '14.0%' })
    expect(compareCell(r, 'income')).toEqual({ value: '£421k', note: 'Passing rent' })
    expect(compareCell(r, 'price')).toEqual({ value: '£2.83m' })
    expect(compareCell(r, 'size')).toEqual({ value: '2,765 sqm' })
    expect(compareCell(r, 'tenure')).toEqual({ value: 'Freehold' })
    expect(compareCell(r, 'lease')).toEqual({ value: '2.5 years' })
  })

  it('shows "Not stated" for every null figure, never zero', () => {
    const r = row({ yieldPct: null, netIncome: null, askingPrice: null, sizeSqm: null, waultYears: null })
    for (const m of ['yield', 'income', 'price', 'size', 'lease'] as const) {
      expect(compareCell(r, m)).toEqual({ value: NOT_STATED })
    }
  })

  it('drops the income basis when there is no income to describe', () => {
    expect(compareCell(row({ netIncome: null }), 'income').note).toBeUndefined()
  })

  it('labels a guide price and shows On Application when no price is given', () => {
    expect(compareCell(row({ priceType: 'guide' }), 'price')).toEqual({ value: '£2.83m', note: 'Guide price' })
    expect(compareCell(row({ priceType: 'on-application', askingPrice: null }), 'price')).toEqual({ value: 'On Application' })
  })

  it('a zero lease stays zero, because zero is a stated figure', () => {
    expect(compareCell(row({ waultYears: 0 }), 'lease')).toEqual({ value: '0 years' })
  })

  it('lists the six rows in the order of the brief, with the lease explained', () => {
    expect(COMPARE_METRICS.map((m) => m.label)).toEqual(['Yield', 'Net Income', 'Asking Price', 'Size', 'Tenure', 'Lease'])
    expect(COMPARE_METRICS.find((m) => m.key === 'lease')?.note).toBe('Average lease length remaining')
  })
})

describe('formatYears', () => {
  it('keeps at most one decimal place', () => {
    expect(formatYears(10)).toBe('10 years')
    expect(formatYears(20.14)).toBe('20.1 years')
  })
})
