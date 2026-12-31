import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import RegionDashboardPage from '@/pages/RegionDashboardPage'

// The real hook reads window.matchMedia, which does not exist here: no DOM library is installed.
vi.mock('@/lib/useMediaQuery', () => ({ DESKTOP_QUERY: '', useMediaQuery: () => true }))

const render = (path: string) =>
  renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/region/:slug" element={<RegionDashboardPage />} />
      </Routes>
    </MemoryRouter>,
  )
const backLinks = (html: string) => html.match(/<a [^>]*>(?:(?!<\/a>).)*Back to Regions<\/a>/g) ?? []

describe('RegionDashboardPage: Back to Regions', () => {
  it.each(['asia', 'europe', 'uk'])('links %s to /regions above the title, with or without filters', (slug) => {
    for (const query of ['', '?class=offices&minYield=6&sort=price-asc']) {
      const html = render(`/region/${slug}${query}`)
      const links = backLinks(html)
      expect(links).toHaveLength(1)
      // Exactly /regions: no filters travel with it.
      expect(links[0]).toContain('href="/regions"')
      expect(links[0]).toContain('<svg')
      expect(html.indexOf('Back to Regions')).toBeLessThan(html.indexOf('<h1'))
    }
  })

  it('leaves the Region Not Found page with its own plain link', () => {
    const html = render('/region/atlantis')
    expect(html).toContain('Region Not Found')
    expect(backLinks(html)).toHaveLength(1)
    expect(html).not.toContain('<svg')
  })
})
