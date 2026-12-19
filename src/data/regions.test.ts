import { describe, expect, it } from 'vitest'
import { REGIONS } from './regions'

// Lists the real filenames, so a wrong upper or lower case letter fails here and not only on Netlify.
const files = Object.keys(import.meta.glob('/public/images/regions/*.webp')).map((path) => path.replace('/public', ''))

describe('region images', () => {
  it('gives all 8 regions an image', () => {
    expect(REGIONS).toHaveLength(8)
    for (const r of REGIONS) expect(r.image, r.name).toBeTruthy()
  })

  it('points every region at a file that exists, with exact filename case', () => {
    for (const r of REGIONS) expect(files, r.name).toContain(r.image)
  })

  it('uses each file once and leaves no unused files', () => {
    expect([...files].sort()).toEqual(REGIONS.map((r) => r.image).sort())
  })
})
