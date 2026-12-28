import { describe, expect, it } from 'vitest'
import { regionLabel } from '@/lib/regionLabel'
import { formatPageTitle } from '@/lib/usePageTitle'

describe('formatPageTitle', () => {
  it('says the site is an unofficial prototype', () => {
    expect(formatPageTitle('Login')).toBe('Login | Unofficial Prototype')
  })

  it('reads United Kingdom for the UK region', () => {
    expect(formatPageTitle(regionLabel('UK'))).toBe('United Kingdom | Unofficial Prototype')
  })
})
