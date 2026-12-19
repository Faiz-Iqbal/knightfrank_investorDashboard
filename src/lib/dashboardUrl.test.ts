import { describe, expect, it } from 'vitest'
import { regionPath, withFilters } from './dashboardUrl'
import { filtersFromSearchParams } from './filters'

describe('regionPath', () => {
  it('adds the query only when there is one', () => {
    expect(regionPath('uk', new URLSearchParams())).toBe('/region/uk')
    expect(regionPath('middle-east', new URLSearchParams('class=hotels&maxPrice=136.15'))).toBe(
      '/region/middle-east?class=hotels&maxPrice=136.15',
    )
  })
})

describe('withFilters', () => {
  it('changes one filter and keeps unrelated params', () => {
    const current = new URLSearchParams('country=England&class=offices&q=hello')
    const next = withFilters(current, { ...filtersFromSearchParams(current), sort: 'price-asc' })
    expect(next.get('sort')).toBe('price-asc')
    expect(next.get('country')).toBe('England')
    expect(next.get('class')).toBe('offices')
    expect(next.get('q')).toBe('hello')
  })

  it('replaces the new city, incomeProducing and limit params too', () => {
    const current = new URLSearchParams('city=Dubai&incomeProducing=1&limit=3&q=hello')
    const next = withFilters(current, { sort: 'yield-desc', city: 'Glasgow' })
    expect(next.get('city')).toBe('Glasgow')
    expect(next.has('incomeProducing')).toBe(false)
    expect(next.has('limit')).toBe(false)
    expect(next.get('q')).toBe('hello')
  })

  it('removes a filter that was cleared', () => {
    const current = new URLSearchParams('country=England&class=offices')
    const next = withFilters(current, { ...filtersFromSearchParams(current), country: undefined })
    expect(next.has('country')).toBe(false)
    expect(next.get('class')).toBe('offices')
  })
})
