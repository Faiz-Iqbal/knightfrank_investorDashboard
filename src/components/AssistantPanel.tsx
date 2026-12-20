import { useEffect, useRef } from 'react'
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
// Below 1024px the cap keeps it on screen: once the assistant is scrolled to the top, the box starts 96px
// down, so 8rem leaves 32px under it on a short or toolbar-shrunk screen. dvh follows Safari's toolbars.
const COMPACT_BOX = 'h-[360px] max-lg:h-[min(360px,calc(100dvh-8rem))]'
// Already this close to the top of the screen: do not scroll.
const NEAR_TOP_PX = 24

// The search bar, then the conversation once there is something in it. Expanded, the conversation
// covers the cards on desktop; below 1024px the whole assistant becomes a sheet under the header.
// Compact, it stays in the page on every screen size.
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
  const slotRef = useRef<HTMLDivElement>(null)
  const layout = useCoveringLayer(open, wide, { panel: panelRef, slot: slotRef })
  const sheet = layout?.mode === 'sheet' ? layout : null
  const layer = layout?.mode === 'desktop' ? layout : null

  // On a phone the compact box sits low in the page, so a new question would answer off screen. When a
  // question starts, bring the assistant to the top of the screen. Not on desktop, not when expanded (the
  // sheet is already at the top), not when it is already near the top, and not again when the reply lands.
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
    // While the sheet is fixed, this box keeps its height in the page so nothing underneath moves.
    <div ref={panelRef} style={sheet ? { height: sheet.reserve } : undefined}>
      <section
        aria-label="AI Assistant"
        className={cn('flex flex-col gap-3', sheet && 'fixed inset-x-0 bottom-0 z-40 bg-white px-6 py-4 md:px-20')}
        style={sheet ? { top: sheet.top } : undefined}
      >
        <AssistantBar disabled={disabled} hasThread={hasThread} thinking={pending !== null} onAsk={onAsk} />
        {hasThread && (
          // On desktop the slot keeps the compact height in the page while the conversation covers the cards.
          <div ref={slotRef} className={cn('relative', sheet ? 'min-h-0 flex-1' : COMPACT_BOX)}>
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
              className={layer ? 'absolute inset-x-0 top-0 z-10' : 'h-full'}
              style={layer ? { height: layer.height } : undefined}
            />
          </div>
        )}
      </section>
    </div>
  )
}
