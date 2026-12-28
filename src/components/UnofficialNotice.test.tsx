import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { GreetingBar } from '@/components/GreetingBar'
import { UnofficialNotice } from '@/components/UnofficialNotice'
import LoginPage from '@/pages/LoginPage'

describe('the site says it is not official', () => {
  it('on the login pages', () => {
    const html = renderToStaticMarkup(<UnofficialNotice />)
    expect(html).toContain('This is not a Knight Frank website.')
    expect(html).toContain('Please do not enter real details.')
  })

  it('on every signed-in page', () => {
    expect(renderToStaticMarkup(<GreetingBar />)).toContain('Unofficial prototype, not a Knight Frank website')
  })
})

describe('LoginPage', () => {
  it('shows the demo details and has no field to type a real password into', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    )
    expect(html).toContain('Welcome2026')
    expect(html).not.toContain('<input')
    expect(html).not.toContain('<form')
  })
})
