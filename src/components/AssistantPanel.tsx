import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AssistantBar } from '@/components/AssistantBar'
import { Conversation } from '@/components/Conversation'
import { useCoveringLayer } from '@/lib/useCoveringLayer'
import { DESKTOP_QUERY, useMediaQuery } from '@/lib/useMediaQuery'
import type { UnderstoodKey } from '@/lib/understoodChips'
import { cn } from '@/lib/utils'
import { useAssistantStore } from '@/store/assistantStore'

interface Props {
  /** True until the properties have loaded: the assistant needs them to build its vocabulary. */
  disabled: boolean
  /** Returns false when the question was not taken, for example while a reply is pending. */
  onAsk: (text: string) => boolean
  onRemoveChip: (messageId: number, key: UnderstoodKey) => void
  onStartAgain: () => void
}

// Height of the compact box. Measured at 1440 and 2560 wide: typical replies need 230 to 250px, and the
// longest brief query (four-line question, six chips) needs 358px, so every brief search fits unscrolled.
// Below 1024px the cap keeps the box and the bar under it on screen: once the assistant is scrolled to the
// top, the bar and caption need about 95px below the box, so 8rem leaves a margin on a short or
// toolbar-shrunk screen. dvh follows Safari's toolbars.
const COMPACT_BOX = 'h-[360px] max-lg:h-[min(360px,calc(100dvh-8rem))]'
// Already this close to the top of the screen: do not scroll.
const NEAR_TOP_PX = 24

// Chat-app order: the conversation (once there is something in it), then the bar, then its caption.
// Expanded, the whole assistant covers the cards down to the bottom of the screen, with the bar pinned
// at the bottom: on desktop from where the box starts, below 1024px as a sheet under the header.
export function AssistantPanel({ disabled, onAsk, onRemoveChip, onStartAgain }: Props) {
  const messages = useAssistantStore((s) => s.messages)
  const pending = useAssistantStore((s) => s.pending)
  const pendingId = useAssistantStore((s) => s.nextId)
  const expanded = useAssistantStore((s) => s.expanded)
  const setExpanded = useAssistantStore((s) => s.setExpanded)
  // A pending question counts: the conversation appears as soon as it is asked.
  const hasThread = messages.length > 0 || pending !== null
  const open = expanded && hasThread
  const wide = useMediaQuery(DESKTOP_QUERY)
  const panelRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const layout = useCoveringLayer(open, wide, panelRef)
  // Expanded, the Try Asking menu opens upward and may use the room between the top of the layer and
  // the bar, scrolling inside it. With a phone keyboard up the room is small, so every example stays reachable.
  const [menuRoom, setMenuRoom] = useState<number | undefined>(undefined)
  useLayoutEffect(() => {
    const section = sectionRef.current
    const bar = barRef.current
    if (!layout || !section || !bar) {
      setMenuRoom(undefined)
      return
    }
    // 4px: the gap the menu leaves above the bar (mb-1).
    setMenuRoom(Math.max(0, Math.floor(bar.getBoundingClientRect().top - section.getBoundingClientRect().top - 4)))
  }, [layout])

  // On a phone the assistant sits low in the page, and the first question pushes the bar below the screen.
  // When a question starts, bring the assistant to the top of the screen. Not on desktop, not when expanded
  // (the sheet is already at the top), not when it is already near the top, and not again when the reply lands.
  const wasPending = useRef(false)
  useEffect(() => {
    const started = pending !== null && !wasPending.current
    wasPending.current = pending !== null
    if (!started || wide || open) return
    const top = panelRef.current?.getBoundingClientRect().top ?? 0
    if (Math.abs(top) <= NEAR_TOP_PX) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: window.scrollY + top, behavior: calm ? 'auto' : 'smooth' })
  }, [pending, wide, open])

  // Leaving the dashboard collapses it, so coming back never opens straight into the covering layer.
  useEffect(() => () => setExpanded(false), [setExpanded])

  // The bar stops Esc when it closes its dropdown, so this only sees an Esc meant for the conversation.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, setExpanded])

  return (
    // While the assistant covers the cards, this box keeps its compact height in the page so nothing moves.
    <div ref={panelRef} className="relative" style={layout ? { height: layout.reserve } : undefined}>
      <section
        ref={sectionRef}
        aria-label="AI Assistant"
        className={cn(
          'flex flex-col gap-3',
          layout?.mode === 'desktop' && 'absolute inset-x-0 z-10 bg-white pb-6',
          layout?.mode === 'sheet' && 'fixed inset-x-0 z-40 bg-white px-6 py-4 md:px-20',
        )}
        style={layout ? { top: layout.top, height: layout.height } : undefined}
      >
        {hasThread && (
          // relative z-10, like the caption: the box paints over the bar's glow, so the glow never tints it.
          <div className={cn('relative z-10', layout ? 'min-h-0 flex-1' : COMPACT_BOX)}>
            <Conversation
              messages={messages}
              pending={pending}
              pendingId={pendingId}
              expanded={open}
              onAsk={onAsk}
              onRemoveChip={onRemoveChip}
              onStartAgain={onStartAgain}
              onToggleExpanded={() => setExpanded(!open)}
              onShowResults={() => setExpanded(false)}
              className="h-full"
            />
          </div>
        )}
        <AssistantBar
          ref={barRef}
          disabled={disabled}
          hasThread={hasThread}
          thinking={pending !== null}
          menuPlacement={open ? 'up' : 'down'}
          menuMaxHeight={menuRoom}
          onAsk={onAsk}
        />
      </section>
    </div>
  )
}
