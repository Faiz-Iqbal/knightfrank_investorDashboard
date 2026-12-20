import type { CSSProperties } from 'react'

// Each sparkle scales from its own centre, so the box is the path's own (fill-box).
const SPARKLE_CLASS =
  'origin-center animate-sparkle-pulse loop-stagger [transform-box:fill-box] motion-reduce:animate-none motion-reduce:opacity-85'

const SPARKLES = [
  'M10 2L11.8 7.2L17 9L11.8 10.8L10 16L8.2 10.8L3 9L8.2 7.2L10 2Z',
  'M18 13L19 16L22 17L19 18L18 21L17 18L14 17L17 16L18 13Z',
  'M18 3L18.7 5.3L21 6L18.7 6.7L18 9L17.3 6.7L15 6L17.3 5.3L18 3Z',
]

// Three four-point sparkles that pulse one after another. Decorative: the word "Thinking" in the
// polite live region is what is announced. Red on ivory only, never on black.
export function ThinkingSparkles() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5 shrink-0 text-kf-red"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {SPARKLES.map((d, i) => (
        <path key={d} d={d} className={SPARKLE_CLASS} style={{ '--i': i } as CSSProperties} />
      ))}
    </svg>
  )
}
