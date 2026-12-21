import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { Header } from '@/components/Header'

// Server rendering is enough for the markup, and no DOM library is installed. On the server zustand
// always renders the store's starting state (nothing saved), so a count above 0 is checked in the
// browser run instead.
const render = (path: string) =>
  renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <Header />
    </MemoryRouter>,
  )

/** The opening tag of the Favourites link. */
const favouritesTag = (html: string) => html.match(/<a[^>]*href="\/favourites"[^>]*>/)?.[0] ?? ''

describe('Header: Favourites link', () => {
  it('is a working link to /favourites, no longer a disabled placeholder', () => {
    const html = render('/regions')
    expect(favouritesTag(html)).not.toBe('')
    expect(html).not.toContain('aria-disabled')
  })

  it('shows the count at 0, with the words for screen readers', () => {
    const html = render('/regions')
    expect(html).toMatch(/<span aria-hidden="true" class="[^"]*tabular-nums[^"]*">0<\/span>/)
    expect(html).toContain('<span class="sr-only">, 0 saved</span>')
  })

  it('is the current page only on /favourites', () => {
    expect(favouritesTag(render('/favourites'))).toContain('aria-current="page"')
    for (const path of ['/regions', '/region/uk', '/property/uk-001']) {
      expect(favouritesTag(render(path))).not.toContain('aria-current')
    }
  })

  it('never marks two items as the current page', () => {
    expect(render('/region/europe').match(/aria-current="page"/g)).toHaveLength(1)
    expect(render('/favourites').match(/aria-current="page"/g)).toHaveLength(1)
  })
})
