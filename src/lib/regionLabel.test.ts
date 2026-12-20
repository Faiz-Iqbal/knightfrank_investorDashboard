import { describe, expect, it } from 'vitest'
import { REGIONS } from '@/data/regions'
import { regionLabel } from '@/lib/regionLabel'

describe('regionLabel', () => {
  it('shows UK as United Kingdom', () => {
    expect(regionLabel('UK')).toBe('United Kingdom')
  })

  it('leaves every other region as it is', () => {
    for (const r of REGIONS.filter((r) => r.name !== 'UK')) expect(regionLabel(r.name)).toBe(r.name)
  })
})
