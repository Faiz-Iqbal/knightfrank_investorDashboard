import { describe, expect, it } from 'vitest'
import { MIN_SHEET_PX, sheetBox } from './coveringLayout'

describe('sheetBox', () => {
  it('runs from under the header to the bottom of the screen with no keyboard', () => {
    expect(sheetBox(77, { offsetTop: 0, height: 844 })).toEqual({ top: 77, height: 767 })
  })

  it('stops at the top of the keyboard when the visible area shrinks', () => {
    // 390x844 with a 336px keyboard: 508px visible.
    expect(sheetBox(77, { offsetTop: 0, height: 508 })).toEqual({ top: 77, height: 431 })
  })

  it('starts at the top of the screen when the page is scrolled past the header', () => {
    expect(sheetBox(-401, { offsetTop: 0, height: 664 })).toEqual({ top: 0, height: 664 })
  })

  it('follows iOS panning the visible area down past the header', () => {
    // Panned 120px: what the user sees runs from 120 to 120 + 400 in fixed coordinates.
    expect(sheetBox(77, { offsetTop: 120, height: 400 })).toEqual({ top: 120, height: 400 })
  })

  it('keeps a pan smaller than the header under the header', () => {
    expect(sheetBox(77, { offsetTop: 40, height: 400 })).toEqual({ top: 77, height: 363 })
  })

  it('rounds so the bottom never goes past the visible area', () => {
    expect(sheetBox(77.4, { offsetTop: 0.3, height: 507.9 })).toEqual({ top: 77, height: 431 })
  })

  it('never goes below the minimum height on a tiny visible area', () => {
    expect(sheetBox(77, { offsetTop: 0, height: 150 })).toEqual({ top: 77, height: MIN_SHEET_PX })
  })
})
