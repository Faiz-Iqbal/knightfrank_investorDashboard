// The random look of one snowfall. Pure (the random source is passed in), so it can be tested.
export const FLAKE_COUNT = 40

export interface Snowflake {
  /** Where it starts across the screen, in percent. */
  left: number
  /** Icon size in pixels. */
  size: number
  /** Sideways drift by the time it lands, in pixels; negative is to the left. */
  drift: number
  /** Share of the full fall time this flake takes: smaller is faster. */
  pace: number
  /** When it sets off, as a share of the full fall time. */
  wait: number
}

export function makeSnowflakes(random: () => number = Math.random, count = FLAKE_COUNT): Snowflake[] {
  const between = (min: number, max: number) => min + random() * (max - min)
  return Array.from({ length: count }, (_, i) => ({
    // One flake per equal slice of the screen, so chance never leaves a wide empty gap.
    left: ((i + random()) / count) * 100,
    size: Math.round(between(10, 20)),
    drift: Math.round(between(-40, 40)),
    pace: between(0.65, 1),
    wait: between(0, 0.5),
  }))
}
