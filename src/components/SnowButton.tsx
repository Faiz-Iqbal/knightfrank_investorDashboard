import { Snowflake as SnowflakeIcon } from 'lucide-react'
import { useState } from 'react'
import { Snowfall } from '@/components/Snowfall'
import { makeSnowflakes, type Snowflake } from '@/lib/snowflakes'

// A small seasonal extra in the greeting bar: one press, one short snowfall. Presses while it is
// snowing are ignored, so flakes never pile up. Hidden under reduced motion, where it would do nothing.
export function SnowButton() {
  const [flakes, setFlakes] = useState<Snowflake[] | null>(null)
  return (
    <>
      <button
        type="button"
        aria-label="Let It Snow"
        title="Let It Snow"
        onClick={() => setFlakes((current) => current ?? makeSnowflakes())}
        className="-mr-3 flex size-11 items-center justify-center text-white transition-colors hover:text-border-strong active:text-border-strong motion-reduce:hidden"
      >
        <SnowflakeIcon className="size-4" aria-hidden="true" />
      </button>
      {flakes && <Snowfall flakes={flakes} onDone={() => setFlakes(null)} />}
    </>
  )
}
