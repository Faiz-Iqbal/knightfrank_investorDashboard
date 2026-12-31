import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FadeInImage } from '@/components/FadeInImage'

// Server rendering shows the loading state only. Loaded, failed and cached photos need a real browser.
// loading="lazy" because React's server renderer adds a preload tag in front of any other image.
describe('FadeInImage', () => {
  it('is only the image when no loading layer is given', () => {
    const html = renderToStaticMarkup(<FadeInImage src="/a.jpg" alt="A" loading="lazy" />)
    expect(html).toMatch(/^<img [^>]*>$/)
  })

  it('draws the loading layer before the image while it loads', () => {
    const html = renderToStaticMarkup(<FadeInImage src="/a.jpg" alt="A" loading="lazy" loadingLayer={<i />} />)
    expect(html).toMatch(/^<i><\/i><img [^>]*>$/)
  })
})
