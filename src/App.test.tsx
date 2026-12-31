import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'

// No DOM library is installed, and a server render never follows a redirect. So Navigate is replaced by
// a fake that notes where it points, and visit() renders the real routes again at each new address.
interface Stop {
  to: string
  state?: unknown
}
const fake = vi.hoisted(() => ({
  redirect: null as { to: string; state?: unknown } | null,
  session: { isAuthenticated: false, passwordPassed: false, hasSeenWelcome: false },
}))
vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  Navigate: ({ to, state }: Stop) => {
    fake.redirect = { to, state }
    return null
  },
}))
// On the server zustand only ever renders its starting state, so each test sets the session here.
vi.mock('@/store/sessionStore', () => ({
  useSessionStore: (selector = (s: typeof fake.session): unknown => s) => selector(fake.session),
}))
vi.mock('@/lib/useMediaQuery', () => ({ DESKTOP_QUERY: '', useMediaQuery: () => true }))

/** Every address on the way, the first one included, and the route state at the end. */
function visit(path: string, state?: unknown) {
  const stops: Stop[] = [{ to: path, state }]
  while (stops.length < 6) {
    const { to, state: routeState } = stops[stops.length - 1]
    const [pathname, search] = to.split('?')
    fake.redirect = null
    renderToStaticMarkup(
      <MemoryRouter initialEntries={[{ pathname, search: search ? `?${search}` : '', state: routeState }]}>
        <App />
      </MemoryRouter>,
    )
    if (!fake.redirect) break
    stops.push(fake.redirect)
  }
  return { path: stops.map((s) => s.to), state: stops[stops.length - 1].state }
}

const session = (changes: Partial<typeof fake.session>) => Object.assign(fake.session, changes)
beforeEach(() => session({ isAuthenticated: false, passwordPassed: false, hasSeenWelcome: false }))

describe('a visitor who has not seen the welcome page', () => {
  it.each(['/login', '/login/verify'])('goes from %s straight to /welcome', (path) => {
    expect(visit(path).path).toEqual([path, '/welcome'])
  })

  it('goes from a protected page to /welcome, and the page is remembered with its filters', () => {
    const { path, state } = visit('/region/uk?class=offices')
    expect(path).toEqual(['/region/uk?class=offices', '/login', '/welcome'])
    expect(state).toMatchObject({ from: { pathname: '/region/uk', search: '?class=offices' } })
  })

  it('goes from the home address to /welcome', () => {
    expect(visit('/').path.at(-1)).toBe('/welcome')
  })

  it('keeps the remembered page after a refresh on a login step', () => {
    const state = { from: { pathname: '/property/uk-032', search: '' } }
    expect(visit('/login', state)).toEqual({ path: ['/login', '/welcome'], state })
    expect(visit('/login/verify', state)).toEqual({ path: ['/login/verify', '/welcome'], state })
  })

  it('stays on /welcome when opening it', () => {
    expect(visit('/welcome').path).toEqual(['/welcome'])
  })
})

describe('a visitor who has seen the welcome page', () => {
  beforeEach(() => session({ hasSeenWelcome: true }))

  it('can use the login, and a protected page goes to /login only (so Log Out does too)', () => {
    expect(visit('/login').path).toEqual(['/login'])
    expect(visit('/regions').path).toEqual(['/regions', '/login'])
  })

  it('reaches the verify step only after the password step', () => {
    expect(visit('/login/verify').path).toEqual(['/login/verify', '/login'])
    session({ passwordPassed: true })
    expect(visit('/login/verify').path).toEqual(['/login/verify'])
  })
})

describe('someone signed in', () => {
  it.each(['/welcome', '/login', '/login/verify'])('goes from %s to /regions, also after a refresh', (path) => {
    session({ isAuthenticated: true })
    expect(visit(path).path).toEqual([path, '/regions'])
  })
})
