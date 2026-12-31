import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { PageBackLink } from '@/components/PageBackLink'

const html = renderToStaticMarkup(
  <MemoryRouter>
    <PageBackLink to="/region/uk?class=offices" label="Back to Results" />
  </MemoryRouter>,
)

describe('PageBackLink', () => {
  it('links to the address it is given, named by its label only', () => {
    expect(html).toMatch(/^<a [^>]*href="\/region\/uk\?class=offices"/)
    expect(html.replace(/<[^>]*>/g, '')).toBe('Back to Results')
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/)
  })

  it('has a 44px tap target below 1024px', () => {
    expect(html).toMatch(/<a [^>]*class="[^"]*\bmin-h-11\b[^"]*\blg:min-h-0\b/)
  })
})
