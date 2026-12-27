import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Footer } from '@/components/Footer'

describe('Footer', () => {
  it('labels the data and says which currency prices are shown in', () => {
    const html = renderToStaticMarkup(<Footer />)
    expect(html).toContain('All other properties are fictional sample data.')
    expect(html).toContain(
      'Asking prices and net income are shown in US dollars at fixed indicative exchange rates; each property page also shows the local currency.',
    )
  })

  it('states the copyright', () => {
    expect(renderToStaticMarkup(<Footer />)).toContain('© 2026 Mohammed Faiz. All rights reserved.')
  })
})
