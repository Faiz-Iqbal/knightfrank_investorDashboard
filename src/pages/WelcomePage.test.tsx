import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import WelcomePage from '@/pages/WelcomePage'

const html = renderToStaticMarkup(
  <MemoryRouter initialEntries={['/welcome']}>
    <WelcomePage />
  </MemoryRouter>,
)
const text = html.replace(/<[^>]*>/g, '|').replace(/&#x27;/g, "'")

describe('WelcomePage', () => {
  it('says what the site is', () => {
    expect(text).toContain('|AI Intern Technical Challenge|')
    expect(text).toContain(
      "|This is an unofficial prototype of a global investment portal, built by Mohammed Faiz for Knight Frank's AI Intern Technical Challenge. It is not a Knight Frank website. It uses a demo login, and there are no real accounts.|",
    )
  })

  it('has one control, Continue to Demo, which opens the login', () => {
    expect(html.match(/<(a|button)\b/g)).toHaveLength(1)
    expect(html).toMatch(/<a [^>]*href="\/login"[^>]*>Continue to Demo<\/a>/)
  })

  it('has no logo or other picture, no tagline and no vision line', () => {
    expect(html).not.toMatch(/<(img|svg|picture)\b/)
    expect(html).not.toContain('Connecting people')
    expect(html).not.toContain('Partnership')
  })

  it('has no form and nothing to type into', () => {
    expect(html).not.toMatch(/<(form|input|textarea|select)\b/)
  })
})
