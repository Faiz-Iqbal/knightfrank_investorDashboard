import { Search } from 'lucide-react'
import { EXAMPLE_QUERIES } from '@/lib/assistantReply'
import { cn } from '@/lib/utils'

// What each brief query does, so the user knows before clicking that one opens another region.
const TAGS = ['Search', 'Opens the Middle East', 'Compare', 'Search']

interface Props {
  id: string
  /** Set by the panel from its expanded state: up when the bar is pinned at the bottom of the screen. */
  placement: 'up' | 'down'
  /** Upward only: the room above the bar. Taller than that, the menu scrolls inside. */
  maxHeight?: number
  onPick: (query: string) => void
}

export function TryAskingMenu({ id, placement, maxHeight, onPick }: Props) {
  const up = placement === 'up'
  return (
    // Pressing the menu must not take focus from the input. iOS Safari does not focus a tapped button, so
    // the input would blur with no related target, the bar would close this menu, and the click would never land.
    <div
      id={id}
      onMouseDown={(e) => e.preventDefault()}
      className={cn(
        'absolute inset-x-0 z-20 border border-primary bg-white',
        // It slides in from the bar's side: down from above when compact, up from below when expanded.
        up ? 'bottom-full mb-1 animate-menu-up overflow-y-auto overscroll-contain' : 'top-full mt-1 animate-menu-down',
      )}
      style={up && maxHeight !== undefined ? { maxHeight } : undefined}
    >
      <p className="px-5 pt-3 pb-2 text-[12px] text-muted">Try Asking</p>
      <ul aria-label="Try Asking">
        {EXAMPLE_QUERIES.map((query, i) => (
          <li key={query} className="border-t border-border">
            <button
              type="button"
              onClick={() => onPick(query)}
              className="flex w-full items-start gap-3 px-5 py-3.5 text-left hover:bg-surface focus-visible:-outline-offset-2 sm:items-center"
            >
              <Search className="mt-0.5 size-4 shrink-0 text-muted sm:mt-0" aria-hidden="true" />
              <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                <span className="min-w-0 flex-1 text-[15px] leading-[22px]">{query}</span>
                <span className="text-[12px] whitespace-nowrap text-muted">{TAGS[i]}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="border-t border-border px-5 py-3 text-[12px] leading-4 text-muted">
        Simulated assistant: it turns questions into filters against the sample data. It is not a live language
        model.
      </p>
    </div>
  )
}
