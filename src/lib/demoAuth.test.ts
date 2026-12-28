import { describe, expect, it } from 'vitest'
import { isCodeCorrect, isPasswordCorrect } from './demoAuth'

describe('isCodeCorrect', () => {
  it('accepts exactly the demo code', () => {
    expect(isCodeCorrect('482913')).toBe(true)
  })

  it('rejects empty, short, long, wrong and padded codes', () => {
    for (const bad of ['', '48291', '4829130', '123456', ' 482913', '482913 ', '482 913']) {
      expect(isCodeCorrect(bad), `"${bad}"`).toBe(false)
    }
  })
})

describe('isPasswordCorrect', () => {
  it('accepts the username or the email, in any case, with the password', () => {
    expect(isPasswordCorrect('investor', 'Welcome2026')).toBe(true)
    expect(isPasswordCorrect('  Investor@Example.com ', 'Welcome2026')).toBe(true)
  })

  it('rejects a wrong identifier or password, and a password with the wrong case', () => {
    expect(isPasswordCorrect('someone', 'Welcome2026')).toBe(false)
    expect(isPasswordCorrect('investor', 'welcome2026')).toBe(false)
    expect(isPasswordCorrect('', '')).toBe(false)
  })
})
