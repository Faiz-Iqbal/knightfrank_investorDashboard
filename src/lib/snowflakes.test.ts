import { describe, expect, it } from 'vitest'
import { FLAKE_COUNT, makeSnowflakes } from './snowflakes'

describe('makeSnowflakes', () => {
  it('makes the full number of flakes', () => {
    expect(makeSnowflakes()).toHaveLength(FLAKE_COUNT)
  })

  it('stays within its limits at both ends of the random range', () => {
    for (const random of [() => 0, () => 0.999999]) {
      for (const f of makeSnowflakes(random)) {
        expect(f.left).toBeGreaterThanOrEqual(0)
        expect(f.left).toBeLessThan(100)
        expect(f.size).toBeGreaterThanOrEqual(10)
        expect(f.size).toBeLessThanOrEqual(20)
        expect(Math.abs(f.drift)).toBeLessThanOrEqual(40)
        expect(f.pace + f.wait).toBeLessThanOrEqual(1.5)
      }
    }
  })

  it('spreads the flakes across the whole width', () => {
    const slice = 100 / FLAKE_COUNT
    makeSnowflakes().forEach((f, i) => expect(Math.floor(f.left / slice + 1e-9)).toBe(i))
  })
})
