import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { ComparisonPhoneTable } from '@/components/ComparisonPhoneTable'
import raw from '@/data/properties.json'
import { buildComparison } from '@/lib/comparison'
import type { Property } from '@/types/property'

// Server rendering is enough: these checks read the markup, and no DOM library is installed.
const properties = raw as unknown as Property[]
const pick = (...ids: string[]) => ids.map((id) => properties.find((p) => p.id === id)!)
const render = (shown: Property[], compared: Property[]) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <ComparisonPhoneTable
        shown={shown}
        compared={compared}
        sections={buildComparison(shown)}
        onPick={() => {}}
        onRemove={() => {}}
      />
    </MemoryRouter>,
  )
const all = (html: string, pattern: RegExp) => html.match(pattern) ?? []

// The longest name, a confidential property, and one with most figures missing.
const three = pick('uk-032', 'eu-006', 'uk-007')
const withThree = render([three[2], three[1]], three)
const withTwo = render(three.slice(0, 2), three.slice(0, 2))

describe('ComparisonPhoneTable', () => {
  it('is a real table, with its roles written out and each figure in a row with its label', () => {
    for (const html of [withTwo, withThree]) {
      expect(all(html, /<table role="table"/g)).toHaveLength(1)
      expect(all(html, /<th role="columnheader"/g)).toHaveLength(2)
      expect(all(html, /<th role="rowheader" scope="row"/g)).toHaveLength(12)
      for (const tag of all(html, /<(tr|td|th|thead|tbody|tfoot)[ >][^>]*/g)) expect(tag).toContain('role="')
      // Label column, then one cell per property: every row that is not a section title.
      for (const tr of all(html, /<tr.*?<\/tr>/g).filter((row) => !row.includes('rowgroup'))) {
        expect(all(tr, /<t[dh][ >]/g)).toHaveLength(3)
      }
    }
  })

  it('with two properties shows plain names and no note about tags', () => {
    expect(withTwo).not.toContain('<select')
    expect(withTwo).not.toContain('Tags compare')
    for (const [column, p] of three.slice(0, 2).entries()) {
      expect(withTwo).toMatch(new RegExp(`<span id="compare-shown-${column}"[^>]*>${p.name}</span>`))
    }
  })

  it('with three makes each name a labelled picker holding all three', () => {
    const selects = all(withThree, /<select.*?<\/select>/g)
    expect(selects.map((s) => s.match(/aria-label="([^"]*)"/)?.[1])).toEqual([
      'First property shown',
      'Second property shown',
    ])
    for (const select of selects) expect(all(select, /<option/g)).toHaveLength(3)
    expect(selects[0]).toContain('<option value="uk-007" selected="">')
    expect(selects[1]).toContain('<option value="eu-006" selected="">')
    expect(withThree).toContain('Tags compare the two properties shown.')
  })

  it('names each column by the property on screen', () => {
    for (const [column, name] of [three[2].name, three[1].name].entries()) {
      expect(withThree).toContain(`aria-labelledby="compare-shown-${column}"`)
      expect(withThree).toMatch(new RegExp(`<span id="compare-shown-${column}"[^>]*>${name}</span>`))
    }
  })

  it('has a remove button and a View Property link for the two on screen only', () => {
    expect(all(withThree, /aria-label="Remove /g)).toHaveLength(2)
    for (const p of [three[1], three[2]]) {
      expect(withThree).toContain(`aria-label="Remove ${p.name} From Compare"`)
      expect(withThree).toContain(`href="/property/${p.id}?from=%2Fcompare"`)
    }
  })

  it('shows the Confidential tag only where it applies', () => {
    expect(all(withThree, />Confidential</g)).toHaveLength(1)
    expect(render(pick('uk-032', 'uk-007'), three)).not.toContain('Confidential')
  })

  it('never animates the sticky names or anything around them', () => {
    expect(all(withThree, /<tr[^>]*sticky[^>]*>/g)).toHaveLength(1)
    for (const tag of all(withThree, /<(table|thead|tr)[^>]*>/g)) expect(tag).not.toContain('animate-')
  })
})
