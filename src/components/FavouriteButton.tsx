import { Heart } from 'lucide-react'
import { cn } from '@/lib/utils'

const LABEL = 'Save To Favourites'

interface Props {
  /** True when the property is in the investor's favourites. */
  saved: boolean
  onToggle: () => void
}

// A toggle button: the name stays the same and aria-pressed carries the state, so a screen reader says
// "Save To Favourites, toggle button, pressed" rather than a name that contradicts the state.
// A black outline heart when not saved, filled brand red when saved (fill and stroke). Only the icon
// changes colour, through the shared colour transition, which reduced motion makes instant.
// The page passes the state in, so the button is plain to test and knows nothing about storage.
export function FavouriteButton({ saved, onToggle }: Props) {
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={LABEL}
      title={LABEL}
      onClick={onToggle}
      className="flex size-11 shrink-0 items-center justify-center border border-border-strong bg-white text-primary transition-colors hover:bg-surface active:bg-border"
    >
      <Heart
        className={cn('size-5 transition-colors', saved ? 'fill-kf-red text-kf-red' : 'fill-transparent')}
        aria-hidden="true"
      />
    </button>
  )
}
