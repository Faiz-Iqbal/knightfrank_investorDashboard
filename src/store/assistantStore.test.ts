import { beforeEach, describe, expect, it } from 'vitest'
import type { AssistantReplyDraft } from '@/types/assistant'
import { useAssistantStore } from './assistantStore'

const store = () => useAssistantStore.getState()
const reply = (over: Partial<AssistantReplyDraft> = {}): AssistantReplyDraft => ({
  text: 'Showing 3 offices in the UK.',
  chips: [
    { key: 'region', label: 'Region: UK' },
    { key: 'yield', label: 'Yield: 6% and above' },
  ],
  applied: true,
  suggestions: [],
  examples: [],
  rows: [],
  ...over,
})

beforeEach(() => store().clear())

describe('assistant store', () => {
  it('adds a question and its reply together, in order, with unique ids', () => {
    store().addExchange('offices in the UK', reply())
    store().addExchange('only freehold', reply())
    const m = store().messages
    expect(m.map((x) => x.role)).toEqual(['user', 'assistant', 'user', 'assistant'])
    expect(new Set(m.map((x) => x.id)).size).toBe(4)
    expect(m[2].text).toBe('only freehold')
  })

  it('removes one chip from one reply and clears its recoveries', () => {
    const suggestions = [{ key: 'yield' as const, label: 'Remove the yield filter to see 9', count: 9, filters: { sort: 'yield-desc' as const } }]
    store().addExchange('a', reply())
    store().addExchange('b', reply({ suggestions }))
    const [, first, , second] = store().messages
    store().removeChip(second.id, 'yield')
    const after = store().messages
    expect(after[3].role === 'assistant' && after[3].chips.map((c) => c.key)).toEqual(['region'])
    expect(after[3].role === 'assistant' && after[3].suggestions).toEqual([])
    expect(after[1]).toEqual(first)
  })

  it('clear empties the thread', () => {
    store().addExchange('a', reply())
    store().clear()
    expect(store().messages).toEqual([])
  })

  it('starts collapsed, expands, and clear collapses it again', () => {
    expect(store().expanded).toBe(false)
    store().addExchange('a', reply())
    store().setExpanded(true)
    expect(store().expanded).toBe(true)
    store().clear()
    expect(store().expanded).toBe(false)
  })
})
