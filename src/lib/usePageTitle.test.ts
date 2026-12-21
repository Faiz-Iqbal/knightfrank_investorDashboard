import { describe, expect, it } from 'vitest'
import { regionLabel } from '@/lib/regionLabel'
import { formatPageTitle } from '@/lib/usePageTitle'

describe('formatPageTitle', () => {
  it('adds the Knight Frank suffix, never abbreviated', () => {
    expect(formatPageTitle('Login')).toBe('Login | Knight Frank')
  })

  it('reads United Kingdom for the UK region', () => {
    expect(formatPageTitle(regionLabel('UK'))).toBe('United Kingdom | Knight Frank')
  })
})
