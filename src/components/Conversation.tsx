import { useId, useLayoutEffect, useRef } from 'react'
import { ChatMessage } from '@/components/ChatMessage'
import { Button } from '@/components/ui/button'
import type { UnderstoodKey } from '@/lib/understoodChips'
import type { ChatMessage as Message } from '@/types/assistant'

interface Props {
  messages: Message[]
  onAsk: (text: string) => void
  onRemoveChip: (messageId: number, key: UnderstoodKey) => void
  onStartAgain: () => void
}

// Within this distance of the bottom counts as "at the bottom", so a pixel of rounding does not stop auto-scroll.
const STICK_PX = 24

export function Conversation({ messages, onAsk, onRemoveChip, onStartAgain }: Props) {
  const titleId = useId()
  const logRef = useRef<HTMLDivElement>(null)
  // False once the user scrolls up to read; true again when they return to the bottom.
  const stick = useRef(true)
  const questions = messages.filter((m) => m.role === 'user').length
  const seenQuestions = useRef(questions)
  const latestId = messages[messages.length - 1]?.id

  // Layout effect, so the jump happens before the browser paints and the thread never flickers.
  useLayoutEffect(() => {
    const el = logRef.current
    if (!el) return
    // A question the user just asked always brings its answer into view.
    if (questions > seenQuestions.current) stick.current = true
    seenQuestions.current = questions
    if (stick.current) el.scrollTop = el.scrollHeight
  }, [messages, questions])

  const onScroll = () => {
    const el = logRef.current
    if (el) stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < STICK_PX
  }

  return (
    <section aria-labelledby={titleId} className="flex h-60 flex-col border border-primary bg-white">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-2.5">
        <div className="flex items-baseline gap-3">
          <h2 id={titleId} className="text-[13px] font-semibold">
            Conversation
          </h2>
          <span className="text-[13px] text-muted">
            {questions} {questions === 1 ? 'Question' : 'Questions'}
          </span>
        </div>
        <Button type="button" variant="text" className="text-[13px] underline underline-offset-4" onClick={onStartAgain}>
          Start Again
        </Button>
      </div>
      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label="Conversation"
        tabIndex={0}
        onScroll={onScroll}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto p-5 focus-visible:-outline-offset-2"
      >
        {/* mt-auto keeps a short thread at the bottom, next to the bar's latest answer. */}
        <div className="mt-auto flex flex-col gap-4">
          {messages.map((m) => (
            <ChatMessage
              key={m.id}
              message={m}
              latest={m.id === latestId}
              onAsk={onAsk}
              onRemoveChip={(key) => onRemoveChip(m.id, key)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
