import { Maximize2, Minimize2 } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef, type CSSProperties } from 'react'
import { ChatMessage } from '@/components/ChatMessage'
import { ThinkingBubble } from '@/components/ThinkingBubble'
import { Button } from '@/components/ui/button'
import type { UnderstoodKey } from '@/lib/understoodChips'
import { cn } from '@/lib/utils'
import type { ChatMessage as Message } from '@/types/assistant'

/**
 * Height of the compact box. Measured at 1440 and 2560 wide: typical replies need 230 to 250px, and the
 * longest brief query (four-line question, six chips) needs 358px, so every brief search fits unscrolled.
 */
export const COMPACT_HEIGHT = 360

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
  /** Position and size, set by AssistantPanel: compact in the page, or covering the cards. */
  className?: string
  style?: CSSProperties
}

// Within this distance of the bottom counts as "at the bottom", so a pixel of rounding does not stop auto-scroll.
const STICK_PX = 24
// Text buttons in the header: 44px tall below 1024px for touch.
const headerButton = 'text-[13px] underline underline-offset-4 max-lg:min-h-11'

export function Conversation(props: Props) {
  const { messages, pending, pendingId, expanded, onAsk, onRemoveChip, onStartAgain, onToggleExpanded, onShowResults, className, style } =
    props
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
    <section aria-labelledby={titleId} className={cn('flex flex-col border border-primary bg-white', className)} style={style}>
      {/* On a phone the buttons wrap below the title as a group, never breaking a label in two. */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-border px-5 py-2.5 whitespace-nowrap max-lg:py-0">
        <div className="flex items-baseline gap-3 max-lg:min-h-11 max-lg:items-center">
          <h2 id={titleId} className="text-[13px] font-semibold">
            Conversation
          </h2>
          <span className="text-[13px] text-muted">
            {questions} {questions === 1 ? 'Question' : 'Questions'}
          </span>
        </div>
        <div className="flex items-center gap-5">
          <Button type="button" variant="text" className={headerButton} onClick={onStartAgain}>
            Start Again
          </Button>
          <Button
            ref={expandRef}
            type="button"
            variant="text"
            aria-expanded={expanded}
            aria-controls={logId}
            className="gap-1.5 text-[13px] max-lg:min-h-11"
            onClick={onToggleExpanded}
          >
            <ToggleIcon className="size-4" aria-hidden="true" />
            {expanded ? 'Collapse' : 'Expand'}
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
        {/* mt-auto keeps a short thread at the bottom, next to the bar's latest answer. */}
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
