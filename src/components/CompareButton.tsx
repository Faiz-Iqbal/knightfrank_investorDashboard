import { Check, Columns3 } from 'lucide-react'
import { Link } from 'react-router'

// The height of the heart beside it. From 640px the minimum width fits the longest label, so a long
// property name next to it does not wrap differently when the words change.
const controlClass =
  'inline-flex h-11 shrink-0 items-center justify-center gap-2 border border-border-strong bg-white px-4 text-sm font-semibold text-primary transition-colors hover:bg-surface active:bg-border sm:min-w-48'

interface Props {
  /** True when the property is in the compare list. */
  added: boolean
  /** True when the compare list has no room left. */
  full: boolean
  onToggle: () => void
}

// The words change with the state, so there is no aria-pressed: a screen reader would say it twice.
// Both button states are the same element, so focus stays on it when it is pressed.
// The page passes the state in, so the button is plain to test and knows nothing about storage.
export function CompareButton({ added, full, onToggle }: Props) {
  // Added comes first: a property that is in a full list can still be removed.
  if (full && !added) {
    return (
      <Link to="/compare" className={controlClass}>
        Compare Is Full
      </Link>
    )
  }

  const Icon = added ? Check : Columns3
  return (
    <button type="button" onClick={onToggle} className={controlClass}>
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {added ? 'Added to Compare' : 'Compare'}
    </button>
  )
}
