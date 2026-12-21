import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { PropertyCard } from '@/components/PropertyCard'
import data from '@/data/properties.json'
import type { Property } from '@/types/property'

const properties = data as Property[]
const byId = (id: string) => properties.find((p) => p.id === id) as Property

// Server rendering is enough for the markup, and no DOM library is installed.
const render = (property: Property) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <PropertyCard property={property} entryIndex={0} />
    </MemoryRouter>,
  )

describe('PropertyCard money', () => {
  it('shows price and net income in USD, with no local figure', () => {
    const html = render(byId('me-001'))
    expect(html).toContain('USD 121.17m')
    expect(html).toContain('USD 7.76m')
    expect(html).not.toContain('AED')
  })

  it('keeps "On Application" and "Not stated"', () => {
    const html = render(byId('uk-007'))
    expect(html).toContain('On Application')
    expect(html).toContain('Not stated')
    expect(html).not.toContain('USD')
  })

  it('shows "Not stated", not the local figure, if the USD figure is missing', () => {
    const html = render({ ...byId('me-001'), askingPriceUSD: null, netIncomeUSD: null })
    expect(html).toContain('Not stated')
    expect(html).not.toContain('AED')
    expect(html).not.toContain('USD')
  })
})
