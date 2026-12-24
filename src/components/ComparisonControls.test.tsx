import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ComparisonControls } from '@/components/ComparisonControls'

// Server rendering is enough: these checks read the markup, and no DOM library is installed.
const noop = () => {}
const render = (count: number, differencesOnly = false, hiddenRows = 0, hiddenRowsOnPhone = hiddenRows) =>
  renderToStaticMarkup(
    <ComparisonControls
      ids={['a', 'b', 'c'].slice(0, count)}
      onAdd={noop}
      differencesOnly={differencesOnly}
      onDifferencesOnly={noop}
      hiddenRows={hiddenRows}
      hiddenRowsOnPhone={hiddenRowsOnPhone}
      onDownload={noop}
    />,
  )
const buttons = (html: string) => html.match(/<button.*?<\/button>/g) ?? []
const text = (html: string) => html.replace(/<[^>]*>/g, '')

describe('ComparisonControls', () => {
  it('shows only Add Property with fewer than two properties', () => {
    for (const count of [0, 1]) {
      const html = render(count)
      expect(buttons(html).map(text)).toEqual(['Add Property'])
      expect(html).not.toContain('checkbox')
      expect(html).not.toContain('print window')
    }
  })

  it('shows all three, in order, with two or three', () => {
    for (const count of [2, 3]) {
      const html = render(count)
      expect(text(html)).toMatch(/^Show Differences OnlyAdd PropertyDownload Comparison/)
      expect(html).toContain('Opens your print window. Choose Save as PDF.')
    }
  })

  it('has one primary button: Download Comparison', () => {
    const primary = buttons(render(2)).filter((b) => /class="[^"]*\bbg-primary\b/.test(b))
    expect(primary.map(text)).toEqual(['Download Comparison'])
  })

  it('disables Add Property when full, with a note tied to it', () => {
    const add = buttons(render(3))[0] ?? ''
    const id = add.match(/aria-describedby="([^"]+)"/)?.[1]
    expect(add).toContain('disabled=""')
    expect(render(3)).toContain(`<p id="${id}">3 of 3 added. Remove one to add another.</p>`)
    expect(buttons(render(2))[0]).not.toContain('disabled=""')
    expect(render(2)).not.toContain('Remove one')
  })

  it('says how many rows are hidden, in a polite live region that is always there', () => {
    const status = (html: string) => html.match(/<p role="status"[^>]*>(.*?)<\/p>/)?.[1]
    expect(status(render(2))).toBe('')
    expect(status(render(2, true, 4))).toContain('>4 matching rows hidden<')
    expect(status(render(2, true, 1))).toContain('>1 matching row hidden<')
    expect(status(render(1, true, 12))).toBe('')
  })

  it('counts the two on screen on a phone, and every property above that', () => {
    const html = render(3, true, 2, 5)
    expect(html).toContain('<span class="md:hidden">5 matching rows hidden</span>')
    expect(html).toContain('<span class="hidden md:inline">2 matching rows hidden</span>')
  })

  it('shows every control on a phone too', () => {
    for (const control of [...buttons(render(3)), ...(render(3).match(/<label[^>]*>/g) ?? [])]) {
      expect(control).not.toMatch(/class="[^"]*\bhidden\b/)
    }
  })

  it('ticks a real checkbox', () => {
    expect(render(2, true)).toMatch(/<input type="checkbox"[^>]*checked=""/)
    expect(render(2)).not.toContain('checked=""')
  })
})
