import { Snowflake as SnowflakeIcon } from 'lucide-react'
import { useRef, type CSSProperties } from 'react'
import type { Snowflake } from '@/lib/snowflakes'

interface Props {
  flakes: Snowflake[]
  /** Called once, when the last flake has landed. */
  onDone: () => void
}

// One snowfall over the whole screen. Purely decorative: hidden from screen readers, and clicks and
// scrolling pass straight through it. Grey, because white flakes would vanish on the white pages.
export function Snowfall({ flakes, onDone }: Props) {
  // Counting landings means the fall time lives only in tokens.css, with no matching timer here.
  const landed = useRef(0)
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden text-muted motion-reduce:hidden"
      onAnimationEnd={() => {
        landed.current += 1
        if (landed.current === flakes.length) onDone()
      }}
    >
      {flakes.map((f, i) => (
        <SnowflakeIcon
          key={i}
          size={f.size}
          className="snowflake absolute -top-6"
          style={
            { left: `${f.left}%`, '--drift': `${f.drift}px`, '--pace': f.pace, '--wait': f.wait } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
