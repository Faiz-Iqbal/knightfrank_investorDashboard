import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { ComparisonTable } from '@/components/ComparisonTable'
import raw from '@/data/properties.json'
import { buildComparison } from '@/lib/comparison'
import type { Property } from '@/types/property'

// Server rendering is enough: these checks read the markup, and no DOM library is installed.
const properties = raw as unknown as Property[]
const pick = (...ids: string[]) => ids.map((id) => properties.find((p) => p.id === id)!)
const render = (list: Property[]) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <ComparisonTable properties={list} sections={buildComparison(list)} onRemove={() => {}} />
    </MemoryRouter>,
  )
const all = (html: string, pattern: RegExp) => html.match(pattern) ?? []

// A real listing, a confidential one, and one with most figures missing.
const list = pick('uk-019', 'eu-006', 'uk-007')
const html = render(list)

describe('ComparisonTable', () => {
  it('is one table with a column header per property and three row groups', () => {
    expect(all(html, /<table/g)).toHaveLength(1)
    expect(all(html, /scope="col"/g)).toHaveLength(3)
    expect(all(html, /scope="rowgroup"/g)).toHaveLength(3)
    expect(all(html, /scope="row"/g)).toHaveLength(12)
    expect(all(render(pick('uk-019', 'eu-006')), /scope="col"/g)).toHaveLength(2)
  })

  it('names each column by the property alone, not by its button', () => {
    for (const p of list) {
      expect(html).toContain(`aria-labelledby="compare-${p.id}"`)
      expect(html).toMatch(new RegExp(`<span id="compare-${p.id}"[^>]*>${p.name}</span>`))
    }
  })

  it('has a named remove button and a View Property link for each property', () => {
    for (const p of list) {
      expect(html).toContain(`aria-label="Remove ${p.name} From Compare"`)
      expect(html).toContain(`href="/property/${p.id}?from=%2Fcompare"`)
    }
  })

  it('shows the Confidential tag only where it applies', () => {
    expect(all(html, />Confidential</g)).toHaveLength(1)
    expect(render(pick('uk-019', 'uk-007'))).not.toContain('Confidential')
  })

  it('labels every advisor as fictional', () => {
    expect(all(html, />Fictional advisor</g)).toHaveLength(3)
  })

  it('makes a stated yield large, but never "Not stated"', () => {
    expect(html).toMatch(/font-serif text-4xl[^>]*>14\.0%/)
    expect(html).not.toMatch(/font-serif text-4xl[^>]*>Not stated/)
  })

  it('hides the bars from screen readers', () => {
    const bars = all(html, /<div[^>]*class="mt-2 h-1 bg-surface[^>]*>/g)
    expect(bars.length).toBeGreaterThan(0)
    for (const bar of bars) expect(bar).toContain('aria-hidden="true"')
  })

  it('never animates the sticky names or anything around them', () => {
    const sticky = all(html, /<t[hd][^>]*sticky[^>]*>/g)
    expect(sticky).toHaveLength(4)
    for (const tag of [...sticky, ...all(html, /<(table|thead|tr)[^>]*>/g)]) expect(tag).not.toContain('animate-')
  })
})
