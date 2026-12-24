import { describe, expect, it } from 'vitest'
import raw from '@/data/properties.json'
import { buildComparison, differencesOnly, type FigureCell } from './comparison'
import type { Property } from '@/types/property'

const properties = raw as unknown as Property[]
const real = (id: string) => properties.find((p) => p.id === id)!

const base = real('eu-002')
/** A sample property with every figure stated; each test changes only what it is about. */
const make = (changes: Partial<Property>): Property => ({ ...base, ...changes })

function cells(list: Property[], key: string): FigureCell[] {
  const row = buildComparison(list)
    .flatMap((s) => s.rows)
    .find((r) => r.key === key)
  if (row?.kind !== 'figures') throw new Error(`no figures row "${key}"`)
  return row.cells
}
const values = (list: Property[], key: string) => cells(list, key).map((c) => c.value)
const tags = (list: Property[], key: string) => cells(list, key).map((c) => c.tag)
const bars = (list: Property[], key: string) => cells(list, key).map((c) => c.bar)

describe('buildComparison: shape', () => {
  it('has three sections with their rows in order', () => {
    const shape = buildComparison([base, base]).map((s) => [s.title, s.rows.map((r) => r.label)])
    expect(shape).toEqual([
      ['Returns', ['Yield', 'Net Income', 'Asking Price', 'Price Per sqm']],
      ['Income Security', ['Average Lease Length Remaining', 'Occupancy', 'Tenure']],
      ['The Property', ['Size', 'Type', 'Region', 'Highlights', 'Advisor']],
    ])
  })

  it('has one cell per property, for two and for three', () => {
    for (const list of [[base, base], [base, base, base]]) {
      for (const row of buildComparison(list).flatMap((s) => s.rows)) expect(row.cells).toHaveLength(list.length)
    }
  })

  it('shows the region as a person reads it', () => {
    expect(values([real('uk-001'), base], 'region')).toEqual(['United Kingdom', 'Europe'])
  })
})

describe('buildComparison: tags', () => {
  const low = make({ yieldPct: 5, netIncomeUSD: 1e6, askingPriceUSD: 1e7, waultYears: 2, occupancyPct: 80, sizeSqm: 1000 })
  const mid = make({ yieldPct: 6, netIncomeUSD: 2e6, askingPriceUSD: 3e7, waultYears: 4, occupancyPct: 90, sizeSqm: 2000 })
  const high = make({ yieldPct: 8, netIncomeUSD: 4e6, askingPriceUSD: 8e7, waultYears: 8, occupancyPct: 100, sizeSqm: 4000 })

  it('marks the lead with the right word, across three properties', () => {
    const list = [low, mid, high]
    expect(tags(list, 'yield')).toEqual([null, null, 'Highest'])
    expect(tags(list, 'income')).toEqual([null, null, 'Highest'])
    expect(tags(list, 'price')).toEqual(['Lowest', null, null])
    expect(tags(list, 'price-per-sqm')).toEqual(['Lowest', null, null])
    expect(tags(list, 'wault')).toEqual([null, null, 'Longest'])
    expect(tags(list, 'occupancy')).toEqual([null, null, 'Highest'])
    expect(tags(list, 'size')).toEqual([null, null, 'Largest'])
  })

  it('works for two properties, in either order', () => {
    expect(tags([high, low], 'yield')).toEqual(['Highest', null])
    expect(tags([high, low], 'price')).toEqual([null, 'Lowest'])
  })

  it('never tags or ranks tenure, type or region', () => {
    for (const key of ['tenure', 'type', 'region']) {
      expect(tags([low, high], key)).toEqual([null, null])
      expect(bars([low, high], key)).toEqual([null, null])
    }
  })

  it('uses only the four factual words', () => {
    const used = new Set(['yield', 'income', 'price', 'price-per-sqm', 'wault', 'occupancy', 'size'].flatMap((k) => tags([low, high], k)))
    expect([...used].filter((t) => t !== null).sort()).toEqual(['Highest', 'Largest', 'Longest', 'Lowest'])
  })
})

describe('buildComparison: ties', () => {
  it('gives no tag when the lead reads the same as another cell, even if the numbers differ', () => {
    const list = [make({ yieldPct: 8.12 }), make({ yieldPct: 8.14 }), make({ yieldPct: 5 })]
    expect(values(list, 'yield')).toEqual(['8.1%', '8.1%', '5.0%'])
    expect(tags(list, 'yield')).toEqual([null, null, null])
  })

  it('keeps the bars in a tie, all stone', () => {
    const list = [make({ yieldPct: 8 }), make({ yieldPct: 8 }), make({ yieldPct: 4 })]
    expect(bars(list, 'yield')).toEqual([
      { share: 1, lead: false },
      { share: 1, lead: false },
      { share: 0.5, lead: false },
    ])
  })

  it('still tags the lead when only the others tie', () => {
    expect(tags([make({ yieldPct: 5 }), make({ yieldPct: 5 }), make({ yieldPct: 8 })], 'yield')).toEqual([null, null, 'Highest'])
  })

  it('judges a tie for the lowest price on the shown text too', () => {
    const list = [make({ askingPriceUSD: 10_001_000 }), make({ askingPriceUSD: 10_002_000 }), make({ askingPriceUSD: 5e7 })]
    expect(tags(list, 'price')).toEqual([null, null, null])
  })
})

describe('buildComparison: bars', () => {
  it('measures each bar against the largest figure, and only the tagged one leads', () => {
    const list = [make({ askingPriceUSD: 5e7 }), make({ askingPriceUSD: 1e8 })]
    // The lowest price is tagged, so the lead bar is the short one.
    expect(bars(list, 'price')).toEqual([
      { share: 0.5, lead: true },
      { share: 1, lead: false },
    ])
  })

  it('has no bars for price per sqm or occupancy, which are still tagged', () => {
    const list = [make({ sizeSqm: 1000, occupancyPct: 90 }), make({ sizeSqm: 2000, occupancyPct: 100 })]
    expect(bars(list, 'price-per-sqm')).toEqual([null, null])
    expect(tags(list, 'price-per-sqm')).toEqual([null, 'Lowest'])
    expect(bars(list, 'occupancy')).toEqual([null, null])
    expect(tags(list, 'occupancy')).toEqual([null, 'Highest'])
  })
})

describe('buildComparison: figures that are not stated', () => {
  it('ranks only the stated ones', () => {
    const list = [make({ yieldPct: null }), make({ yieldPct: 6 }), make({ yieldPct: 8 })]
    expect(values(list, 'yield')).toEqual(['Not stated', '6.0%', '8.0%'])
    expect(tags(list, 'yield')).toEqual([null, null, 'Highest'])
    expect(bars(list, 'yield')).toEqual([null, { share: 0.75, lead: false }, { share: 1, lead: true }])
  })

  it('has no tag and no bar when only one figure is stated', () => {
    const list = [make({ waultYears: null }), make({ waultYears: 6 })]
    expect(values(list, 'wault')).toEqual(['Not stated', '6 years'])
    expect(tags(list, 'wault')).toEqual([null, null])
    expect(bars(list, 'wault')).toEqual([null, null])
  })

  it('shows "Not stated" everywhere when nothing is stated', () => {
    const none = make({
      yieldPct: null, netIncome: null, netIncomeUSD: null, askingPrice: null, askingPriceUSD: null,
      sizeSqm: null, waultYears: null, occupancyPct: null,
    })
    for (const key of ['yield', 'income', 'price', 'price-per-sqm', 'wault', 'occupancy', 'size']) {
      expect(values([none, none], key)).toEqual(['Not stated', 'Not stated'])
      expect(tags([none, none], key)).toEqual([null, null])
    }
  })
})

describe('buildComparison: net income basis', () => {
  const rent = make({ netIncomeUSD: 5e6, incomeBasis: 'Passing rent' })
  const net = make({ netIncomeUSD: 3e6, incomeBasis: null })

  it('does not rank passing rent against a net income', () => {
    expect(tags([rent, net], 'income')).toEqual([null, null])
    expect(bars([rent, net], 'income')).toEqual([null, null])
  })

  it('ranks when every basis is the same', () => {
    expect(tags([rent, { ...rent, netIncomeUSD: 4e6 }], 'income')).toEqual(['Highest', null])
    expect(tags([net, { ...net, netIncomeUSD: 4e6 }], 'income')).toEqual([null, 'Highest'])
  })

  it('ignores the basis of a property with no stated income', () => {
    const none = make({ netIncome: null, netIncomeUSD: null, incomeBasis: null })
    expect(tags([rent, none, { ...rent, netIncomeUSD: 4e6 }], 'income')).toEqual(['Highest', null, null])
  })

  it('shows the basis and the local figure under the value', () => {
    expect(cells([real('uk-019'), base], 'income').map((c) => c.notes)).toEqual([
      ['Passing rent', 'Local income: £421k'],
      ['Local income: €6.15m'],
    ])
  })
})

describe('buildComparison: price', () => {
  it('shows "On Application" and does not rank it', () => {
    const list = [make({ priceType: 'on-application', askingPriceUSD: null }), make({ askingPriceUSD: 5e7 })]
    expect(values(list, 'price')).toEqual(['On Application', 'USD 50m'])
    expect(tags(list, 'price')).toEqual([null, null])
    expect(values(list, 'price-per-sqm')[0]).toBe('Not stated')
  })

  it('says when a price is a guide price, and still ranks it', () => {
    const list = [make({ priceType: 'guide', askingPriceUSD: 4e7 }), make({ askingPriceUSD: 5e7 })]
    expect(cells(list, 'price')[0].notes).toEqual(['Guide price', 'Local price: €93.2m'])
    expect(tags(list, 'price')).toEqual(['Lowest', null])
  })

  it('works out the price per sqm in whole dollars', () => {
    expect(values([base, base], 'price-per-sqm')).toEqual(['USD 1,735', 'USD 1,735'])
  })

  it('has no price per sqm without a size', () => {
    const list = [make({ sizeSqm: null, sizeNote: '193 beds' }), base]
    expect(values(list, 'price-per-sqm')).toEqual(['Not stated', 'USD 1,735'])
    // The words still show in the Size row, but words cannot be ranked.
    expect(values(list, 'size')).toEqual(['193 beds', '58,000 sqm'])
    expect(tags(list, 'size')).toEqual([null, null])
  })
})

describe('buildComparison: tenure', () => {
  const notes = (p: Property) => cells([p, base], 'tenure')[0].notes

  it('shows the years remaining when there is no note', () => {
    expect(notes(real('eu-003'))).toEqual(['45 years remaining'])
  })

  it('shows only the note when it already gives the years', () => {
    for (const id of ['uk-004', 'uk-014', 'uk-033']) expect(notes(real(id))).toEqual([real(id).tenureNote])
  })

  it('shows both when the note does not contain that number', () => {
    const lease = { tenure: 'Leasehold', leaseYearsRemaining: 45 } as const
    expect(notes(make({ ...lease, tenureNote: 'Granted for 145 years' }))).toEqual(['45 years remaining', 'Granted for 145 years'])
    expect(notes(make({ ...lease, tenureNote: 'Ground rent 45,000 pa' }))).toEqual(['45 years remaining', 'Ground rent 45,000 pa'])
  })

  it('adds nothing when the term is not stated, or the property is freehold', () => {
    expect(notes(real('uk-028'))).toEqual(['Long leasehold (term not stated)'])
    expect(notes(base)).toEqual([])
  })
})

describe('differencesOnly', () => {
  const show = (...list: Property[]) => {
    const { sections, hidden } = differencesOnly(buildComparison(list))
    return { titles: sections.map((s) => s.title), keys: sections.flatMap((s) => s.rows.map((r) => r.key)), hidden }
  }

  it('hides every row where all properties say the same, and counts them', () => {
    const { keys, hidden } = show(base, make({ yieldPct: 8, occupancyPct: 90 }))
    expect(keys).toEqual(['yield', 'occupancy'])
    expect(hidden).toBe(10)
  })

  it('hides a section with no rows left, heading and all', () => {
    expect(show(base, make({ yieldPct: 8 })).titles).toEqual(['Returns'])
    expect(show(base, base)).toEqual({ titles: [], keys: [], hidden: 12 })
  })

  it('keeps a row with the same value but a different note', () => {
    expect(show(base, make({ incomeBasis: 'Passing rent' })).keys).toEqual(['income'])
  })

  it('hides a row nobody states, and keeps one that only some state', () => {
    const none = make({ occupancyPct: null })
    expect(show(none, none).keys).not.toContain('occupancy')
    expect(show(none, base).keys).toEqual(['occupancy'])
  })

  it('compares highlights and advisors by their text', () => {
    const other = make({ highlights: ['Rail connection on site'], advisor: { ...base.advisor, phone: '+44 20 7946 0101' } })
    expect(show(base, other).keys).toEqual(['highlights', 'advisor'])
  })

  it('keeps a row when only one of three differs', () => {
    expect(show(base, base, make({ tenure: 'Leasehold' })).keys).toEqual(['tenure'])
  })

  it('leaves tags and bars as they were', () => {
    const all = buildComparison([base, make({ yieldPct: 8 })])
    expect(differencesOnly(all).sections[0].rows[0]).toBe(all[0].rows[0])
  })
})

describe('buildComparison: every property in the data', () => {
  it('never shows null, NaN, undefined or Infinity', () => {
    properties.forEach((p, i) => {
      const other = properties[(i + 1) % properties.length]
      for (const row of buildComparison([p, other]).flatMap((s) => s.rows)) {
        const text = row.cells.flatMap((cell) => {
          if (Array.isArray(cell)) return cell
          if ('phone' in cell) return [cell.name, cell.phone]
          return [cell.value, ...cell.notes, String(cell.bar?.share ?? '')]
        })
        expect(text.join(' | '), `${p.id} ${row.key}`).not.toMatch(/null|NaN|undefined|Infinity/)
      }
    })
  })
})
