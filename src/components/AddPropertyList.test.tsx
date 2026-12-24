import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { AddPropertyList } from '@/components/AddPropertyList'
import raw from '@/data/properties.json'
import type { Property } from '@/types/property'

const properties = raw as unknown as Property[]
const two = ['eu-002', 'uk-007'].map((id) => properties.find((p) => p.id === id)!)
const render = (addable: Property[], hasFavourites: boolean, full = false) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <AddPropertyList addable={addable} hasFavourites={hasFavourites} full={full} onAdd={() => {}} />
    </MemoryRouter>,
  )

describe('AddPropertyList', () => {
  it('lists each favourite with a named Add button and its yield', () => {
    const html = render(two, true)
    for (const p of two) expect(html).toContain(`aria-label="Add ${p.name} To Compare"`)
    expect(html).toContain('Yield 6.6%')
    expect(html).toContain('Yield Not stated')
  })

  it('explains the heart and Compare when there are no favourites', () => {
    const html = render([], false)
    expect(html).toContain('No Favourites Yet')
    expect(html).toContain('select the heart')
    expect(html).toContain('href="/regions"')
  })

  it('says so when every favourite is already added', () => {
    const html = render([], true)
    expect(html).toContain('All Your Favourites Are Added')
    expect(html).not.toContain('No Favourites Yet')
  })

  it('offers nothing to add when the list is full', () => {
    const html = render(two, true, true)
    expect(html).toContain('3 of 3 added. Remove one to add another.')
    expect(html).not.toContain('<button')
  })
})
