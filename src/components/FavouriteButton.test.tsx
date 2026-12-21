import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FavouriteButton } from '@/components/FavouriteButton'

// Server rendering is enough: these checks read the markup, and no DOM library is installed.
const noop = () => {}
const off = renderToStaticMarkup(<FavouriteButton saved={false} onToggle={noop} />)
const on = renderToStaticMarkup(<FavouriteButton saved onToggle={noop} />)

describe('FavouriteButton', () => {
  it('is a toggle button that is not pressed, with an outline heart, when not saved', () => {
    expect(off).toMatch(/^<button type="button" aria-pressed="false"/)
    expect(off).toContain('fill-transparent')
    expect(off).not.toContain('fill-kf-red')
  })

  it('is pressed, with a filled heart, when saved', () => {
    expect(on).toMatch(/^<button type="button" aria-pressed="true"/)
    expect(on).toContain('fill-kf-red')
    expect(on).not.toContain('fill-transparent')
  })

  it('keeps the same name and tooltip in both states', () => {
    for (const html of [off, on]) {
      expect(html).toContain('aria-label="Save To Favourites"')
      expect(html).toContain('title="Save To Favourites"')
      expect(html).not.toContain('Remove')
    }
  })

  it('has a 44px square target and a decorative 20px heart', () => {
    expect(off).toMatch(/<button[^>]*class="[^"]*size-11/)
    const svg = off.match(/<svg[^>]*>/)?.[0] ?? ''
    expect(svg).toContain('size-5')
    expect(svg).toContain('aria-hidden="true"')
  })

  it('changes only the icon colour, with the shared colour transition', () => {
    const svg = (html: string) => html.match(/<svg[^>]*>/)?.[0] ?? ''
    expect(svg(off)).toContain('transition-colors')
    expect(svg(off).replace('fill-transparent', '')).toBe(svg(on).replace('fill-kf-red text-kf-red', ''))
  })

  it('is red only on the saved heart: fill and stroke, never the button itself', () => {
    const button = (html: string) => html.match(/<button[^>]*>/)?.[0] ?? ''
    expect(off).not.toContain('kf-red')
    expect(on).toContain('text-kf-red')
    expect(button(on)).not.toContain('kf-red')
    expect(button(on).replace('aria-pressed="true"', 'aria-pressed="false"')).toBe(button(off))
  })
})
