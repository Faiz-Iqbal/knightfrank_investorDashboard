import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { CompareButton } from '@/components/CompareButton'

// Server rendering is enough: these checks read the markup, and no DOM library is installed.
const render = (added: boolean, full: boolean) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <CompareButton added={added} full={full} onToggle={() => {}} />
    </MemoryRouter>,
  )
const text = (html: string) => html.replace(/<[^>]*>/g, '')

const off = render(false, false)
const on = render(true, false)
const onAndFull = render(true, true)
const full = render(false, true)

describe('CompareButton', () => {
  it('is a "Compare" button when not added and there is room', () => {
    expect(off).toMatch(/^<button type="button"/)
    expect(text(off)).toBe('Compare')
    expect(off).toContain('lucide-columns-3')
  })

  it('is an "Added to Compare" button with a check when added', () => {
    expect(on).toMatch(/^<button type="button"/)
    expect(text(on)).toBe('Added to Compare')
    expect(on).toContain('lucide-check')
  })

  it('can still be removed when the list is full', () => {
    expect(onAndFull).toBe(on)
  })

  it('is a link to the compare page when not added and the list is full', () => {
    expect(full).toMatch(/^<a [^>]*href="\/compare"/)
    expect(text(full)).toBe('Compare Is Full')
    expect(full).not.toContain('<button')
  })

  it('has no aria-pressed in any state, because the words carry it', () => {
    for (const html of [off, on, onAndFull, full]) expect(html).not.toContain('aria-pressed')
  })

  it('is 44px tall and secondary in every state: never red, never solid black', () => {
    for (const html of [off, on, full]) {
      expect(html).toMatch(/^<[^>]*class="[^"]*\bh-11\b/)
      expect(html).toContain('bg-white')
      expect(html).not.toContain('kf-red')
      expect(html).not.toContain('bg-primary')
    }
  })
})
