import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { THINKING_MS, createDelayedTurn } from './delayedTurn'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('delayed turn', () => {
  it('waits 2000 ms by default', () => {
    expect(THINKING_MS).toBe(2000)
  })

  it('commits once, exactly when the pause ends, not before', () => {
    const turn = createDelayedTurn()
    const commit = vi.fn()
    expect(turn.start(commit)).toBe(true)
    expect(turn.busy).toBe(true)
    vi.advanceTimersByTime(1999)
    expect(commit).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(commit).toHaveBeenCalledTimes(1)
    expect(turn.busy).toBe(false)
    vi.advanceTimersByTime(10_000)
    expect(commit).toHaveBeenCalledTimes(1)
  })

  it('ignores a second start while a turn is waiting', () => {
    const turn = createDelayedTurn()
    const first = vi.fn()
    const second = vi.fn()
    turn.start(first)
    vi.advanceTimersByTime(1000)
    expect(turn.start(second)).toBe(false)
    vi.advanceTimersByTime(1000)
    expect(first).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(10_000)
    expect(second).not.toHaveBeenCalled()
  })

  it('cancel stops a waiting commit, so no stale reply lands later', () => {
    const turn = createDelayedTurn()
    const commit = vi.fn()
    turn.start(commit)
    vi.advanceTimersByTime(1500)
    turn.cancel()
    expect(turn.busy).toBe(false)
    vi.advanceTimersByTime(10_000)
    expect(commit).not.toHaveBeenCalled()
  })

  it('cancel with nothing waiting is harmless', () => {
    const turn = createDelayedTurn()
    expect(() => turn.cancel()).not.toThrow()
    expect(turn.busy).toBe(false)
  })

  it('starts a new turn after a commit, and after a cancel', () => {
    const turn = createDelayedTurn()
    const a = vi.fn()
    const b = vi.fn()
    const c = vi.fn()
    turn.start(a)
    vi.advanceTimersByTime(THINKING_MS)
    expect(turn.start(b)).toBe(true)
    turn.cancel()
    expect(turn.start(c)).toBe(true)
    vi.advanceTimersByTime(THINKING_MS)
    expect([a, b, c].map((f) => f.mock.calls.length)).toEqual([1, 0, 1])
  })

  it('honours a custom pause', () => {
    const turn = createDelayedTurn(500)
    const commit = vi.fn()
    turn.start(commit)
    vi.advanceTimersByTime(499)
    expect(commit).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(commit).toHaveBeenCalledTimes(1)
  })
})
