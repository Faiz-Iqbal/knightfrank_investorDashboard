import { useEffect, useRef } from 'react'
import { AssistantBar } from '@/components/AssistantBar'
import { COMPACT_HEIGHT, Conversation } from '@/components/Conversation'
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

// The search bar, then the conversation once there is something in it. Expanded, the conversation
// covers the cards on desktop; below 1024px the whole assistant becomes a sheet under the header.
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
          <div ref={slotRef} className={cn('relative', sheet && 'min-h-0 flex-1')} style={sheet ? undefined : { height: COMPACT_HEIGHT }}>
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
