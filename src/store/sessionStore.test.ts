import { beforeEach, describe, expect, it, vi } from 'vitest'

// zustand saves to window.localStorage when the store is created, and tests run without a browser,
// so a small fake goes in first.
const saved = new Map<string, string>()
vi.stubGlobal('window', {
  localStorage: {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => void saved.set(key, value),
    removeItem: (key: string) => void saved.delete(key),
  },
})
const { useSessionStore } = await import('./sessionStore')

const store = () => useSessionStore.getState()
const flags = () => ({ isAuthenticated: store().isAuthenticated, passwordPassed: store().passwordPassed })

beforeEach(() => {
  store().logOut()
  saved.clear()
})

describe('session store: two steps', () => {
  it('a wrong password leaves both flags off', () => {
    expect(store().submitPassword('investor', 'nope')).toBe(false)
    expect(flags()).toEqual({ isAuthenticated: false, passwordPassed: false })
  })

  it('a correct password passes step one only', () => {
    expect(store().submitPassword('investor', 'Welcome2026')).toBe(true)
    expect(flags()).toEqual({ isAuthenticated: false, passwordPassed: true })
  })

  it('refuses the code before the password step', () => {
    expect(store().submitCode('482913')).toBe(false)
    expect(flags()).toEqual({ isAuthenticated: false, passwordPassed: false })
  })

  it('a wrong code does not sign in', () => {
    store().submitPassword('investor', 'Welcome2026')
    expect(store().submitCode('000000')).toBe(false)
    expect(flags()).toEqual({ isAuthenticated: false, passwordPassed: true })
  })

  it('a correct code signs in and clears the password step', () => {
    store().submitPassword('investor', 'Welcome2026')
    expect(store().submitCode('482913')).toBe(true)
    expect(flags()).toEqual({ isAuthenticated: true, passwordPassed: false })
  })

  it('backToPassword clears the password step', () => {
    store().submitPassword('investor', 'Welcome2026')
    store().backToPassword()
    expect(flags()).toEqual({ isAuthenticated: false, passwordPassed: false })
  })

  it('logOut resets both flags', () => {
    store().submitPassword('investor', 'Welcome2026')
    store().logOut()
    expect(flags()).toEqual({ isAuthenticated: false, passwordPassed: false })

    store().submitPassword('investor', 'Welcome2026')
    store().submitCode('482913')
    store().logOut()
    expect(flags()).toEqual({ isAuthenticated: false, passwordPassed: false })
  })
})

describe('session store: the welcome page', () => {
  it('starts as not seen, and Continue marks it as seen', () => {
    expect(useSessionStore.getInitialState().hasSeenWelcome).toBe(false)
    useSessionStore.setState({ hasSeenWelcome: false })
    store().continueFromWelcome()
    expect(store().hasSeenWelcome).toBe(true)
  })

  it('is never saved', () => {
    store().continueFromWelcome()
    expect(JSON.parse(saved.get('session') ?? '{}').state).toEqual({ isAuthenticated: false })
    expect(saved.get('session')).not.toContain('hasSeenWelcome')
  })

  it('logOut marks it as seen, so Log Out goes to /login even after a refresh', () => {
    useSessionStore.setState({ isAuthenticated: true, hasSeenWelcome: false })
    store().logOut()
    expect(store().hasSeenWelcome).toBe(true)
  })
})

describe('session store: what is saved', () => {
  it('saves only isAuthenticated, never passwordPassed, the password or the code', () => {
    store().submitPassword('investor', 'Welcome2026')
    expect(JSON.parse(saved.get('session') ?? '{}').state).toEqual({ isAuthenticated: false })

    store().submitCode('482913')
    const raw = saved.get('session') ?? ''
    expect(JSON.parse(raw).state).toEqual({ isAuthenticated: true })
    for (const secret of ['passwordPassed', 'Welcome2026', '482913']) expect(raw).not.toContain(secret)
  })
})
