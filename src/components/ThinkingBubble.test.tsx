import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ThinkingBubble } from '@/components/ThinkingBubble'

// Server rendering is enough here: the bubble has no state, and no DOM library is installed.
describe('ThinkingBubble', () => {
  const html = renderToStaticMarkup(<ThinkingBubble />)

  it('keeps the word Thinking and the screen reader text', () => {
    expect(html).toContain('Thinking')
    expect(html).toContain('Assistant is thinking')
  })

  it('shows three sparkles, hidden from screen readers, in the brand red', () => {
    expect(html.match(/<path /g)).toHaveLength(3)
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/)
    expect(html).not.toMatch(/<svg[^>]*(role=|aria-label)/)
    expect(html).toContain('text-kf-red')
    expect(html).toContain('fill="currentColor"')
  })

  it('stops the animation under reduced motion and staggers the three sparkles', () => {
    expect(html.match(/motion-reduce:animate-none/g)).toHaveLength(3)
    expect(html).toContain('--i:0')
    expect(html).toContain('--i:2')
  })

  it('has no pulsing dots left', () => {
    expect(html).not.toContain('animate-pulse')
    expect(html).not.toContain('size-1 ')
  })
})
