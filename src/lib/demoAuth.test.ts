import { describe, expect, it } from 'vitest'
import { digitsOnly, isCodeCorrect, isPasswordCorrect } from './demoAuth'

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

describe('digitsOnly', () => {
  it('keeps only digits', () => {
    expect(digitsOnly('482 913')).toBe('482913')
    expect(digitsOnly('48-29-13')).toBe('482913')
    expect(digitsOnly('abc4d8e2')).toBe('482')
    expect(digitsOnly('')).toBe('')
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
