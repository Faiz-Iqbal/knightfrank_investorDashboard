/**
 * The assistant's simulated thinking pause. Fixed, not random: the pause is honest theatre, not real
 * work, and a fixed value is predictable for users and exact in tests.
 */
export const THINKING_MS = 2000

export interface DelayedTurn {
  /** True while a turn is waiting to be committed. */
  readonly busy: boolean
  /** Runs commit after the pause. Returns false, and schedules nothing, if a turn is already waiting. */
  start: (commit: () => void) => boolean
  /** Drops the waiting turn, so its commit never runs. Safe to call when nothing is waiting. */
  cancel: () => void
}

// Plain TypeScript with no React, so the timing can be unit-tested with fake timers.
export function createDelayedTurn(ms: number = THINKING_MS): DelayedTurn {
  let timer: ReturnType<typeof setTimeout> | null = null
  return {
    get busy() {
      return timer !== null
    },
    start(commit) {
      if (timer !== null) return false
      timer = setTimeout(() => {
        timer = null
        commit()
      }, ms)
      return true
    },
    cancel() {
      if (timer !== null) clearTimeout(timer)
      timer = null
    },
  }
}
