import { Maximize2, Minimize2 } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import { ChatMessage } from '@/components/ChatMessage'
import { ThinkingBubble } from '@/components/ThinkingBubble'
import { Button } from '@/components/ui/button'
import type { UnderstoodKey } from '@/lib/understoodChips'
import { cn } from '@/lib/utils'
import type { ChatMessage as Message } from '@/types/assistant'

interface Props {
  messages: Message[]
  /** The question waiting for its reply during the thinking pause, or null. */
  pending: string | null
  /** The id the pending question will get once its reply arrives. */
  pendingId: number
  expanded: boolean
  onAsk: (text: string) => void
  onRemoveChip: (messageId: number, key: UnderstoodKey) => void
  onStartAgain: () => void
  onToggleExpanded: () => void
  /** Collapses, so the cards a reply changed come into view. */
  onShowResults: () => void
  /** Size, set by AssistantPanel: it fills its slot, compact or expanded. */
  className?: string
}

// Within this distance of the bottom counts as "at the bottom", so a pixel of rounding does not stop auto-scroll.
const STICK_PX = 24
// Text buttons in the header: 44px tall below 1024px for touch.
const headerButton = 'text-[13px] underline underline-offset-4 max-lg:min-h-11'

export function Conversation(props: Props) {
  const { messages, pending, pendingId, expanded, onAsk, onRemoveChip, onStartAgain, onToggleExpanded, onShowResults, className } = props
  const titleId = useId()
  const logId = useId()
  const logRef = useRef<HTMLDivElement>(null)
  const expandRef = useRef<HTMLButtonElement>(null)
  // False once the user scrolls up to read; true again when they return to the bottom.
  const stick = useRef(true)
  // The pending question is shown with the id it will keep, so React reuses the same element when the
  // reply arrives and screen readers do not hear the question twice.
  const shown: Message[] = pending === null ? messages : [...messages, { id: pendingId, role: 'user', text: pending }]
  const questions = shown.filter((m) => m.role === 'user').length
  const seenQuestions = useRef(questions)
  const wasExpanded = useRef(expanded)
  // While thinking, no earlier reply is "latest", so its chips and buttons are only a record.
  const latestId = pending === null ? messages[messages.length - 1]?.id : undefined

  // Layout effect, so the jump happens before the browser paints and the thread never flickers.
  useLayoutEffect(() => {
    const el = logRef.current
    if (!el) return
    // A question the user just asked always brings its answer into view.
    if (questions > seenQuestions.current) stick.current = true
    seenQuestions.current = questions
    if (stick.current) el.scrollTop = el.scrollHeight
  }, [messages, pending, questions])

  // Expanding and collapsing change the box's height. Keep the newest message in view if it was.
  useEffect(() => {
    const el = logRef.current
    if (!el) return
    const observer = new ResizeObserver(() => {
      if (stick.current) el.scrollTop = el.scrollHeight
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // However it was collapsed (button, Esc or Show Results), focus returns to the button that expands it.
  // preventScroll, so moving focus can never scroll the page.
  useEffect(() => {
    if (wasExpanded.current && !expanded) expandRef.current?.focus({ preventScroll: true })
    wasExpanded.current = expanded
  }, [expanded])

  const onScroll = () => {
    const el = logRef.current
    if (el) stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < STICK_PX
  }

  const ToggleIcon = expanded ? Minimize2 : Maximize2
  return (
    <section aria-labelledby={titleId} className={cn('flex flex-col border border-primary bg-white', className)}>
      {/* py-1 and a 30px button keep this header as short as it was with text buttons, so the
          360px box still fits the longest brief example unscrolled. Below 640px the gaps are smaller
          and the count shows only its number (the word stays for screen readers), so the header fits
          one row on a 360px phone, even at 10+ questions. If it still runs out of room, the buttons
          wrap below the title as a group, never breaking a label in two. */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-border px-5 py-1 whitespace-nowrap max-lg:py-0 max-sm:gap-x-2">
        <div className="flex items-baseline gap-3 max-lg:min-h-11 max-lg:items-center max-sm:gap-2">
          <h2 id={titleId} className="text-[13px] font-semibold">
            Conversation
          </h2>
          <span className="text-[13px] text-muted">
            {questions}
            <span className="max-sm:sr-only"> {questions === 1 ? 'Question' : 'Questions'}</span>
          </span>
        </div>
        <div className="flex items-center gap-5 max-sm:gap-3">
          <Button type="button" variant="text" className={headerButton} onClick={onStartAgain}>
            Start Again
          </Button>
          {/* Bordered, as on the boards. Below 1024px icon only in a 44px square; the label stays for
              screen readers, so the button is still named Expand or Collapse. */}
          <Button
            ref={expandRef}
            type="button"
            variant="secondary"
            aria-expanded={expanded}
            aria-controls={logId}
            className="h-7.5 gap-1.5 px-4 text-[13px] max-lg:size-11 max-lg:px-0"
            onClick={onToggleExpanded}
          >
            <ToggleIcon className="size-4" aria-hidden="true" />
            <span className="max-lg:sr-only">{expanded ? 'Collapse' : 'Expand'}</span>
          </Button>
        </div>
      </div>
      <div
        ref={logRef}
        id={logId}
        role="log"
        aria-live="polite"
        aria-label="Conversation"
        tabIndex={0}
        onScroll={onScroll}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-5 focus-visible:-outline-offset-2"
      >
        {/* mt-auto keeps a short thread at the bottom of the box, next to the bar below it. */}
        <div className="mt-auto flex flex-col gap-4">
          {shown.map((m) => (
            <ChatMessage
              key={m.id}
              message={m}
              latest={m.id === latestId}
              expanded={expanded}
              onAsk={onAsk}
              onRemoveChip={(key) => onRemoveChip(m.id, key)}
              onShowResults={onShowResults}
            />
          ))}
          {pending !== null && <ThinkingBubble />}
        </div>
      </div>
    </section>
  )
}
